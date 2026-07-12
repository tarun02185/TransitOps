'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { AnalyticsSummary } from '@/types';
import EmptyState from '@/components/ui/EmptyState';
import { Fuel, Gauge, DollarSign, TrendingUp, Download } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/utils/pdfExport';
import { useTheme } from 'next-themes';

const KPI_CONFIG = [
  { key: 'fuelEfficiency', label: 'FUEL EFFICIENCY', unit: 'km/l', icon: Fuel, border: 'border-t-blue-600', iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
  { key: 'fleetUtilization', label: 'FLEET UTILIZATION', unit: '%', icon: Gauge, border: 'border-t-green-600', iconBg: 'bg-green-50', iconColor: 'text-green-600' },
  { key: 'operationalCost', label: 'OPERATIONAL COST', unit: '₹', icon: DollarSign, border: 'border-t-orange-500', iconBg: 'bg-orange-50', iconColor: 'text-orange-500', prefix: true },
  { key: 'vehicleRoi', label: 'VEHICLE ROI', unit: '%', icon: TrendingUp, border: 'border-t-amber-500', iconBg: 'bg-amber-50', iconColor: 'text-amber-500' },
];

const VEHICLE_COLORS = ['#2563EB', '#16A34A', '#F59E0B', '#DC2626', '#8B5CF6', '#06B6D4', '#EC4899', '#F97316'];

export default function AnalyticsPage() {
  const { token, user } = useAuth();
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [revenueData, setRevenueData] = useState<{ month: string; revenue: number }[]>([]);
  const [costliestData, setCostliestData] = useState<{ vehicle: string; cost: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const role = user?.role || 'dispatcher';
  const canViewFinancials = role === 'fleet_manager' || role === 'financial_analyst';

  const visibleKpis = canViewFinancials
    ? KPI_CONFIG
    : KPI_CONFIG.filter(k => k.key === 'fuelEfficiency' || k.key === 'fleetUtilization');

  useEffect(() => {
    if (!token) return;
    
    const fetchPromises: Promise<any>[] = [
      api<{ data: AnalyticsSummary }>('/analytics/summary', { token }),
    ];

    if (canViewFinancials) {
      fetchPromises.push(
        api<{ data: { month: string; revenue: number }[] }>('/analytics/revenue-chart', { token })
      );
      fetchPromises.push(
        api<{ data: { vehicle: string; cost: number }[] }>('/analytics/costliest-vehicles', { token })
      );
    }

    Promise.all(fetchPromises)
      .then((responses) => {
        setSummary(responses[0].data);
        if (canViewFinancials) {
          setRevenueData(responses[1].data);
          setCostliestData(responses[2].data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, canViewFinancials]);

  const exportCSV = () => {
    if (!summary) return;
    const rows = [
      ['Metric', 'Value'],
      ['Fuel Efficiency (km/l)', summary.fuelEfficiency],
      ['Fleet Utilization (%)', summary.fleetUtilization],
      ['Operational Cost (₹)', summary.operationalCost],
      ['Vehicle ROI (%)', summary.vehicleRoi],
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transitops_analytics.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  const exportPDF = () => {
    if (!summary) return;
    const rows = [
      ['Fuel Efficiency (km/l)', summary.fuelEfficiency.toString()],
      ['Fleet Utilization (%)', summary.fleetUtilization.toString()],
      ['Operational Cost (Rs)', summary.operationalCost.toString()],
      ['Vehicle ROI (%)', summary.vehicleRoi.toString()],
    ];
    exportTableToPDF('Analytics Summary', ['Metric', 'Value'], rows, 'transitops_analytics.pdf');
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-slate-700 rounded w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 bg-gray-200 dark:bg-slate-700 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-gray-200 dark:bg-slate-700 rounded-xl" />
          <div className="h-72 bg-gray-200 dark:bg-slate-700 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!summary) return <EmptyState title="No analytics data" message="Analytics data will appear once you have trips and expenses." />;

  return (
    <div className="space-y-8 animate-[slideUp_200ms_ease-out]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Reports & Analytics</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">Key performance indicators and fleet insights</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={exportCSV} className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-slate-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 active:scale-[0.98]">
            <Download size={16} /> Export CSV
          </button>
          <button onClick={exportPDF} className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 hover:brightness-105 transition-all duration-200 active:scale-[0.98] shadow-sm">
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {visibleKpis.map((kpi) => {
          const Icon = kpi.icon;
          const value = summary[kpi.key as keyof AnalyticsSummary];
          return (
            <div key={kpi.key} className={`bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] py-6 px-5 border-t-[3px] ${kpi.border} hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] transition-all duration-200`}>
              <div className={`w-9 h-9 ${kpi.iconBg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon size={18} className={kpi.iconColor} />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                {kpi.prefix ? `₹${value.toLocaleString()}` : `${value}${kpi.unit === '%' ? '%' : ` ${kpi.unit}`}`}
              </p>
              <p className="text-[11px] font-semibold text-gray-600 dark:text-slate-400 uppercase tracking-[0.05em] mt-1">{kpi.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      {canViewFinancials && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Monthly Revenue</h2>
            </div>
            <div className="p-5 h-72">
              {revenueData.length === 0 ? (
                <EmptyState title="No revenue data" message="Revenue data will appear after completed trips." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData} margin={{ left: 10, right: 10, top: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#F3F4F6'} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: isDark ? '#94A3B8' : '#6B7280' }} />
                    <YAxis tick={{ fontSize: 12, fill: isDark ? '#94A3B8' : '#6B7280' }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', backgroundColor: isDark ? '#1E293B' : '#fff', borderColor: isDark ? '#334155' : '#E5E7EB', color: isDark ? '#F8FAFC' : '#111827', fontSize: '13px' }} />
                    <Bar dataKey="revenue" fill="#F59E0B" radius={[6, 6, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Costliest Vehicles */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Top Costliest Vehicles</h2>
            </div>
            <div className="p-5 h-72">
              {costliestData.length === 0 ? (
                <EmptyState title="No data" message="Cost data will appear after fuel and expense entries." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costliestData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#F3F4F6'} />
                    <XAxis type="number" tick={{ fontSize: 12, fill: isDark ? '#94A3B8' : '#6B7280' }} />
                    <YAxis dataKey="vehicle" type="category" tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#6B7280' }} width={100} />
                    <Tooltip contentStyle={{ borderRadius: '8px', backgroundColor: isDark ? '#1E293B' : '#fff', borderColor: isDark ? '#334155' : '#E5E7EB', color: isDark ? '#F8FAFC' : '#111827', fontSize: '13px' }} />
                    <Bar dataKey="cost" radius={[0, 6, 6, 0]} barSize={24}>
                      {costliestData.map((_, i) => (
                        <Cell key={i} fill={VEHICLE_COLORS[i % VEHICLE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
