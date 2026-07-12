'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { MaintenanceLog, Vehicle } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';
import { Plus, Wrench, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const SERVICE_TYPES = ['Oil Change', 'Brake Repair', 'Tire Replacement', 'Engine Overhaul', 'General Service', 'AC Repair', 'Electrical'];

const EMPTY_FORM = { vehicleId: '', serviceType: 'General Service', cost: '', serviceDate: '', notes: '' };

export default function MaintenancePage() {
  const { token, user } = useAuth();
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const role = user?.role || 'dispatcher';
  const canManage = role === 'fleet_manager';

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      const [logRes, vRes] = await Promise.all([
        api<{ data: MaintenanceLog[] }>('/maintenance', { token }),
        api<{ data: Vehicle[] }>('/vehicles', { token }),
      ]);
      setLogs(logRes.data);
      setVehicles(vRes.data.filter((v: Vehicle) => v.status !== 'On_Trip'));
    } catch { /* silent */ }
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    setSaving(true);
    try {
      await api('/maintenance', {
        method: 'POST', token: token!,
        body: { ...form, cost: parseFloat(form.cost) || 0 },
      });
      toast.success('Maintenance record created — vehicle moved to In Shop');
      setForm(EMPTY_FORM);
      fetchData();
    } catch (err: any) { toast.error(err.message || 'Failed to create'); }
    setSaving(false);
  };

  const handleComplete = async (id: string) => {
    try {
      await api(`/maintenance/${id}`, { method: 'PUT', body: { status: 'Completed' }, token: token! });
      toast.success('Maintenance completed — vehicle restored to Available');
      fetchData();
    } catch (err: any) { toast.error(err.message || 'Failed to update'); }
  };

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all dark:text-white';

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded w-40" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 h-80 bg-gray-200 dark:bg-slate-800 rounded-xl" />
          <div className="lg:col-span-3 h-80 bg-gray-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-[slideUp_200ms_ease-out]">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Maintenance</h1>
        <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">Log and track vehicle service records</p>
      </div>

      {/* State Transition Note */}
      <div className="flex items-center gap-3 px-4 py-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-xl text-sm text-blue-700 dark:text-blue-400">
        <span className="font-medium">Status Flow:</span>
        <span className="flex items-center gap-1">Available <ArrowRight size={14} /> In Shop (Active Maintenance) <ArrowRight size={14} /> Available (Completed)</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left — Log Service Record */}
        {canManage && (
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Plus size={18} className="text-amber-500" /> Log Service Record
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Vehicle</label>
                  <select value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} className={inputClass}>
                    <option value="">Select vehicle</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.registrationNumber} — {v.nameModel}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Service Type</label>
                  <select value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} className={inputClass}>
                    {SERVICE_TYPES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Cost (₹)</label>
                    <input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Service Date</label>
                    <input type="date" value={form.serviceDate} onChange={(e) => setForm({ ...form, serviceDate: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Notes</label>
                  <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputClass + ' h-20 resize-none'} placeholder="Optional notes..." />
                </div>
                <button onClick={handleCreate} disabled={saving} className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 hover:brightness-105 text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50">
                  {saving ? 'Saving...' : 'Log Service Record'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Right — Service Log Table */}
        <div className={canManage ? 'lg:col-span-3' : 'lg:col-span-5'}>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Service Log</h2>
            </div>
            {logs.length === 0 ? (
              <EmptyState title="No records" message="Log a service to see it here." icon={<Wrench size={28} className="text-gray-400" />} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-[#243244]">
                      {['Vehicle', 'Service Type', 'Cost', 'Date', 'Status'].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                      {canManage && <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider"></th>}
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id} className="border-b border-gray-50 dark:border-slate-800 bg-white dark:bg-[#1F2937] hover:bg-amber-50/40 dark:hover:bg-slate-700/50 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-slate-300">{log.vehicle?.registrationNumber || '—'}</td>
                        <td className="px-4 py-3 text-gray-700 dark:text-slate-300">{log.serviceType}</td>
                        <td className="px-4 py-3 text-gray-700 dark:text-slate-300">₹{log.cost.toLocaleString()}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{new Date(log.serviceDate).toLocaleDateString()}</td>
                        <td className="px-4 py-3"><StatusBadge status={log.status} /></td>
                        {canManage && (
                          <td className="px-4 py-3">
                            {log.status === 'Active' && (
                              <button onClick={() => handleComplete(log.id)} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-all duration-200 active:scale-[0.98]">
                                Complete
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
