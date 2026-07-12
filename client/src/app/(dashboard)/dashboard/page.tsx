'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { DashboardData, formatStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import {
  Truck, TruckIcon, Wrench, Route, Clock, Users, Gauge,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useTheme } from 'next-themes';

const KPI_CONFIG = [
  { key: 'activeVehicles', label: 'ACTIVE VEHICLES', icon: Truck, border: 'border-t-blue-600', iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
  { key: 'availableVehicles', label: 'AVAILABLE', icon: TruckIcon, border: 'border-t-green-600', iconBg: 'bg-green-50', iconColor: 'text-green-600' },
  { key: 'inMaintenance', label: 'IN MAINTENANCE', icon: Wrench, border: 'border-t-orange-500', iconBg: 'bg-orange-50', iconColor: 'text-orange-500' },
  { key: 'activeTrips', label: 'ACTIVE TRIPS', icon: Route, border: 'border-t-green-600', iconBg: 'bg-green-50', iconColor: 'text-green-600' },
  { key: 'pendingTrips', label: 'PENDING TRIPS', icon: Clock, border: 'border-t-gray-500', iconBg: 'bg-gray-50', iconColor: 'text-gray-500' },
  { key: 'driversOnDuty', label: 'DRIVERS ON DUTY', icon: Users, border: 'border-t-amber-500', iconBg: 'bg-amber-50', iconColor: 'text-amber-500' },
  { key: 'fleetUtilization', label: 'FLEET UTILIZATION', icon: Gauge, border: 'border-t-orange-500', iconBg: 'bg-orange-50', iconColor: 'text-orange-500', suffix: '%' },
];

const CHART_COLORS: Record<string, string> = {
  Available: '#16A34A',
  'On Trip': '#2563EB',
  'In Shop': '#F97316',
  Retired: '#DC2626',
};

export default function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    if (!token) return;
    api<{ data: DashboardData }>('/dashboard', { token })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-gray-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-72 bg-gray-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) return <EmptyState title="Dashboard unavailable" message="Could not load dashboard data." />;

  const chartData = Object.entries(data.vehicleStatusCounts).map(([name, value]) => ({
    name,
    value,
    fill: CHART_COLORS[name] || '#6B7280',
  }));

  return (
    <div className="space-y-8 animate-[slideUp_200ms_ease-out]">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Dashboard</h1>
        <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">Real-time fleet overview and key metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {KPI_CONFIG.map((kpi) => {
          const Icon = kpi.icon;
          const value = data.kpis[kpi.key as keyof typeof data.kpis];
          return (
            <div
              key={kpi.key}
              className={`bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] py-5 px-4 border-t-[3px] ${kpi.border} hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] transition-all duration-200`}
            >
              <div className={`w-8 h-8 ${kpi.iconBg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon size={16} className={kpi.iconColor} />
              </div>
              <p className="text-[28px] font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
                {value}{kpi.suffix || ''}
              </p>
              <p className="text-[11px] font-semibold text-gray-600 dark:text-slate-400 uppercase tracking-[0.05em] mt-1">
                {kpi.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts & Table Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Trips */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Trips</h2>
          </div>
          {data.recentTrips.length === 0 ? (
            <EmptyState title="No trips yet" message="Create your first trip to see it here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[#243244]">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Trip</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Route</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentTrips.map((trip) => (
                    <tr key={trip.id} className="border-b border-gray-50 dark:border-slate-800 bg-white dark:bg-[#1F2937] hover:bg-amber-50/40 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-gray-600 dark:text-slate-300">{trip.tripCode}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-slate-300">{trip.route}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={trip.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Vehicle Status Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Vehicle Status Distribution</h2>
          </div>
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#F3F4F6'} />
                <XAxis type="number" tick={{ fontSize: 12, fill: isDark ? '#94A3B8' : '#6B7280' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: isDark ? '#94A3B8' : '#6B7280' }} width={70} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', backgroundColor: isDark ? '#1E293B' : '#fff', borderColor: isDark ? '#334155' : '#E5E7EB', color: isDark ? '#F8FAFC' : '#111827', fontSize: '13px' }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={24}>
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
