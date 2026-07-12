'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Driver, DRIVER_STATUSES, formatStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { Plus, Pencil, Trash2, AlertTriangle, Users, Download } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/utils/pdfExport';

const EMPTY_FORM = {
  name: '', licenseNumber: '', licenseCategory: 'HMV', licenseExpiryDate: '',
  contactNumber: '', safetyScore: '100', tripCompliancePct: '100', status: 'Available',
};

export default function DriversPage() {
  const { token, user } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  
  const role = user?.role || 'dispatcher';
  const canCreate = role === 'fleet_manager';
  const canEditCompliance = role === 'safety_officer';
  const canEditAny = canCreate || canEditCompliance;

  const fetchDrivers = useCallback(async () => {
    if (!token) return;
    try {
      const params: Record<string, string> = {};
      if (filterStatus) params.status = filterStatus;
      const res = await api<{ data: Driver[] }>('/drivers', { token, params });
      setDrivers(res.data);
    } catch { /* silent */ }
    setLoading(false);
  }, [token, filterStatus]);

  useEffect(() => { fetchDrivers(); }, [fetchDrivers]);

  const isExpired = (date: string) => new Date(date) < new Date();

  const openAdd = () => { setEditingId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (d: Driver) => {
    setEditingId(d.id);
    setForm({
      name: d.name, licenseNumber: d.licenseNumber, licenseCategory: d.licenseCategory,
      licenseExpiryDate: d.licenseExpiryDate.split('T')[0], contactNumber: d.contactNumber,
      safetyScore: String(d.safetyScore), tripCompliancePct: String(d.tripCompliancePct), status: d.status,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const body = {
        ...form,
        safetyScore: parseFloat(form.safetyScore) || 0,
        tripCompliancePct: parseFloat(form.tripCompliancePct) || 0,
      };
      if (editingId) {
        await api(`/drivers/${editingId}`, { method: 'PUT', body, token: token! });
        toast.success('Driver updated');
      } else {
        await api('/drivers', { method: 'POST', body, token: token! });
        toast.success('Driver added');
      }
      setModalOpen(false);
      fetchDrivers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    }
    setSaving(false);
  };

  const exportPDF = () => {
    if (drivers.length === 0) return;
    const rows = drivers.map(d => [
      d.name,
      d.licenseNumber,
      d.licenseCategory,
      new Date(d.licenseExpiryDate).toLocaleDateString(),
      d.contactNumber,
      d.tripCompliancePct.toString() + '%',
      d.safetyScore.toString(),
      d.status
    ]);
    exportTableToPDF('Drivers & Safety Profiles', ['Name', 'License No.', 'Category', 'Expiry', 'Contact', 'Compliance %', 'Safety Score', 'Status'], rows, 'transitops_drivers.pdf');
  };

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all dark:text-white';

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded w-40" />
        <div className="h-12 bg-gray-200 dark:bg-slate-800 rounded" />
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-gray-200 dark:bg-slate-800 rounded" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-[slideUp_200ms_ease-out]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Drivers & Safety Profiles</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">Manage drivers, licenses, and safety scores</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={exportPDF} className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-200 active:scale-[0.98]">
            <Download size={16} /> Export PDF
          </button>
          {canCreate && (
            <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 hover:brightness-105 text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98]">
              <Plus size={16} /> Add Driver
            </button>
          )}
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterStatus('')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!filterStatus ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'}`}>
          All
        </button>
        {DRIVER_STATUSES.map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === s ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'}`}>
            {formatStatus(s)}
          </button>
        ))}
      </div>

      {/* Table */}
      {drivers.length === 0 ? (
        <EmptyState title="No drivers" message="Add your first driver to get started." icon={<Users size={28} className="text-gray-400" />} />
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#243244]">
                  {['Name', 'License No.', 'Category', 'Expiry', 'Contact', 'Compliance %', 'Safety Score', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-300 uppercase tracking-wider">{h}</th>
                  ))}
                  {canEditAny && <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.id} onClick={() => openEdit(d)} className="border-b border-gray-50 dark:border-slate-800 bg-white dark:bg-[#1F2937] hover:bg-amber-50/40 dark:hover:bg-slate-700/50 cursor-pointer transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-slate-200">{d.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-slate-400">{d.licenseNumber}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{d.licenseCategory}</td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 text-sm ${isExpired(d.licenseExpiryDate) ? 'text-red-600 font-semibold' : 'text-gray-600 dark:text-slate-400'}`}>
                        {isExpired(d.licenseExpiryDate) && <AlertTriangle size={13} className="text-red-500" />}
                        {new Date(d.licenseExpiryDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{d.contactNumber}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{d.tripCompliancePct}%</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-semibold ${d.safetyScore >= 80 ? 'text-green-600' : d.safetyScore >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {d.safetyScore}
                      </span>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                    {canEditAny && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg text-gray-400 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all"><Pencil size={14} /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Driver' : 'Add Driver'}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Full Name</label>
            <input disabled={!canCreate} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${inputClass} disabled:bg-gray-100`} placeholder="Rajesh Kumar" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">License Number</label>
              <input disabled={!canEditCompliance && !!editingId} value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} className={`${inputClass} disabled:bg-gray-100`} placeholder="DL-1234567890" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Category</label>
              <select disabled={!canEditCompliance && !!editingId} value={form.licenseCategory} onChange={(e) => setForm({ ...form, licenseCategory: e.target.value })} className={`${inputClass} bg-white disabled:bg-gray-100`}>
                <option value="LMV">LMV</option>
                <option value="HMV">HMV</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">License Expiry</label>
              <input disabled={!canEditCompliance && !!editingId} type="date" value={form.licenseExpiryDate} onChange={(e) => setForm({ ...form, licenseExpiryDate: e.target.value })} className={`${inputClass} disabled:bg-gray-100`} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Contact Number</label>
              <input disabled={!canCreate} value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} className={`${inputClass} disabled:bg-gray-100`} placeholder="+91 98765 43210" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Safety Score</label>
              <input disabled={!canEditCompliance && !!editingId} type="number" value={form.safetyScore} onChange={(e) => setForm({ ...form, safetyScore: e.target.value })} className={`${inputClass} disabled:bg-gray-100`} min="0" max="100" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Status</label>
              <select disabled={!canEditCompliance && !!editingId} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={`${inputClass} bg-white disabled:bg-gray-100`}>
                {DRIVER_STATUSES.map(s => <option key={s} value={s}>{formatStatus(s)}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-all disabled:opacity-50">
              {saving ? 'Saving...' : editingId ? 'Update' : 'Add Driver'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
