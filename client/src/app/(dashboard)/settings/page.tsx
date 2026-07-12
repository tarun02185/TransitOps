'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ROLE_PERMISSIONS, formatStatus } from '@/types';
import { Settings as SettingsIcon, Shield } from 'lucide-react';
import { toast } from 'sonner';

const MODULES = ['vehicles', 'drivers', 'trips', 'maintenance', 'fuel_logs', 'expenses', 'analytics', 'settings'];
const ROLES = ['fleet_manager', 'dispatcher', 'safety_officer', 'financial_analyst'];

export default function SettingsPage() {
  const { token } = useAuth();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    api<{ data: Record<string, string> }>('/settings', { token })
      .then((res) => setSettings(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api('/settings', { method: 'PUT', body: settings, token: token! });
      toast.success('Settings saved');
    } catch (err: any) { toast.error(err.message || 'Failed to save'); }
    setSaving(false);
  };

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all';

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-40" />
        <div className="h-64 bg-gray-200 rounded-xl" />
        <div className="h-64 bg-gray-200 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-[slideUp_200ms_ease-out]">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Settings & RBAC</h1>
        <p className="text-sm text-gray-500 mt-1">Configure system settings and review access control</p>
      </div>

      {/* General Settings */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <SettingsIcon size={18} className="text-amber-500" /> General Settings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Depot Name</label>
            <input
              value={settings.depot_name || ''}
              onChange={(e) => setSettings({ ...settings, depot_name: e.target.value })}
              className={inputClass}
              placeholder="TransitOps Central"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Currency</label>
            <select
              value={settings.currency || 'INR'}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              className={inputClass + ' bg-white'}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Distance Unit</label>
            <select
              value={settings.distance_unit || 'km'}
              onChange={(e) => setSettings({ ...settings, distance_unit: e.target.value })}
              className={inputClass + ' bg-white'}
            >
              <option value="km">Kilometers (km)</option>
              <option value="miles">Miles (mi)</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-all hover:scale-[1.02] disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      {/* RBAC Matrix */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Shield size={18} className="text-amber-500" /> Role-Based Access Control (RBAC)
        </h2>
        <p className="text-xs text-gray-500 mb-4">This matrix is read-only and defines role permissions across all modules.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Module</th>
                {ROLES.map(role => (
                  <th key={role} className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {formatStatus(role)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODULES.map(mod => (
                <tr key={mod} className="border-b border-gray-50 hover:bg-amber-50/40 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800 capitalize">{formatStatus(mod)}</td>
                  {ROLES.map(role => {
                    const perm = ROLE_PERMISSIONS[role]?.[mod] || 'none';
                    return (
                      <td key={role} className="px-4 py-3 text-center">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider
                          ${perm === 'manage' ? 'bg-green-100 text-green-700' 
                          : perm === 'create_only' || perm === 'compliance_only' ? 'bg-purple-100 text-purple-700'
                          : perm === 'read' ? 'bg-blue-100 text-blue-700' 
                          : 'bg-gray-100 text-gray-400'}`}>
                          {perm.replace('_', ' ')}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
