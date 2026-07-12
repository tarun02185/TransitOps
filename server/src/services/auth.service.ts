import prisma from '../utils/prisma';
import { comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, TokenPayload } from '../utils/jwt';
import crypto from 'crypto';

const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS || '5');
const LOCKOUT_DURATION_MINUTES = parseInt(process.env.LOCKOUT_DURATION_MINUTES || '15');

export class AuthService {
  async login(email: string, password: string, roleName: string) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user) {
      throw { statusCode: 401, message: 'Invalid credentials' };
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMin = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      throw { statusCode: 423, message: `Account locked. Try again in ${remainingMin} minutes.` };
    }

    // Verify role matches
    if (user.role.name !== roleName) {
      throw { statusCode: 401, message: 'Invalid credentials' };
    }

    // Check password
    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      // Increment failed attempts
      const attempts = user.failedLoginAttempts + 1;
      const updateData: any = { failedLoginAttempts: attempts };

      if (attempts >= MAX_LOGIN_ATTEMPTS) {
        updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000);
      }

      await prisma.user.update({ where: { id: user.id }, data: updateData });

      if (attempts >= MAX_LOGIN_ATTEMPTS) {
        throw { statusCode: 423, message: `Account locked after ${MAX_LOGIN_ATTEMPTS} failed attempts. Try again in ${LOCKOUT_DURATION_MINUTES} minutes.` };
      }

      throw { statusCode: 401, message: 'Invalid credentials' };
    }

    // Check if active
    if (!user.isActive) {
      throw { statusCode: 403, message: 'Account is deactivated' };
    }

    // Success — reset failed attempts
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role.name,
      fullName: user.fullName,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store hashed refresh token
    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        refreshToken: hashedRefreshToken,
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role.name,
      },
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);

      // Find user and verify stored refresh token
      const hashedToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: { role: true },
      });

      if (!user || user.refreshToken !== hashedToken) {
        throw { statusCode: 401, message: 'Invalid refresh token' };
      }

      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role.name,
        fullName: user.fullName,
      };

      const newAccessToken = generateAccessToken(tokenPayload);
      return { accessToken: newAccessToken };
    } catch (error: any) {
      if (error.statusCode) throw error;
      throw { statusCode: 401, message: 'Invalid or expired refresh token' };
    }
  }

  async logout(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) throw { statusCode: 404, message: 'User not found' };

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role.name,
    };
  }
}

export const authService = new AuthService();
