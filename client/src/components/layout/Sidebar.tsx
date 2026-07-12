'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ROLE_SIDEBAR_ITEMS } from '@/types';
import {
  LayoutDashboard, Truck, Users, Route, Wrench,
  Fuel, BarChart3, Settings, LogOut, Bus
} from 'lucide-react';
import { ThemeToggle } from '../ui/ThemeToggle';

const NAV_ITEMS: Record<string, { label: string; href: string; icon: React.ReactNode }> = {
  dashboard: { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
  fleet: { label: 'Fleet', href: '/fleet', icon: <Truck size={20} /> },
  drivers: { label: 'Drivers', href: '/drivers', icon: <Users size={20} /> },
  trips: { label: 'Trips', href: '/trips', icon: <Route size={20} /> },
  maintenance: { label: 'Maintenance', href: '/maintenance', icon: <Wrench size={20} /> },
  'fuel-expenses': { label: 'Fuel & Expenses', href: '/fuel-expenses', icon: <Fuel size={20} /> },
  analytics: { label: 'Analytics', href: '/analytics', icon: <BarChart3 size={20} /> },
  settings: { label: 'Settings', href: '/settings', icon: <Settings size={20} /> },
};

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const role = user?.role || 'dispatcher';
  const allowedItems = ROLE_SIDEBAR_ITEMS[role] || [];

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-slate-800 dark:bg-[#0B1220] text-slate-200 flex flex-col z-50 transition-colors border-r dark:border-white/10">
      {/* Logo */}
      <div className="px-5 py-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
          <Bus size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">TransitOps</h1>
          <p className="text-xs text-slate-400">Smart Transport Platform</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {allowedItems.map((key) => {
          const item = NAV_ITEMS[key];
          if (!item) return null;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={key}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-amber-500/10 text-amber-500 border-l-[3px] border-amber-500 -ml-[3px] pl-[15px]'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white dark:hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 space-y-2">
        <div className="px-3 py-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-400">Theme</span>
          <ThemeToggle />
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-white/5 hover:text-white dark:hover:bg-white/5 w-full transition-all"
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
