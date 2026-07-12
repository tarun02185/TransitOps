'use client';

import { useAuth } from '@/context/AuthContext';
import { Search, User } from 'lucide-react';
import { formatStatus } from '@/types';

export default function TopBar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-white/10 flex items-center justify-between px-6 transition-colors">
      {/* Search */}
      <div className="relative w-full max-w-[280px] sm:max-w-xs md:max-w-[320px] lg:max-w-[360px] transition-all duration-200">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-slate-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all"
        />
      </div>

      {/* User */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-600 dark:text-slate-300">{user?.fullName}</span>
        <span className="text-xs px-2.5 py-1 bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-500 rounded-full font-semibold capitalize">
          {user?.role ? formatStatus(user.role) : ''}
        </span>
        <div className="w-9 h-9 bg-amber-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
          {user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
