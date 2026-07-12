'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Driver, DRIVER_STATUSES, formatStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { Plus, Pencil, Trash2, AlertTriangle, Users } from 'lucide-react';
import { toast } from 'sonner';

const EMPTY_FORM = {
  name: '', licenseNumber: '', licenseCategory: 'HMV', licenseExpiryDate: '',
  contactNumber: '', safetyScore: '100', tripCompliancePct: '100', status: 'Available',
};

export default function DriversPage() {
  const { token } = useAuth();
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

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

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api(`/drivers/${deleteId}`, { method: 'DELETE', token: token! });
      toast.success('Driver deleted');
      setDeleteId(null);
      fetchDrivers();
    } catch (err: any) { toast.error(err.message || 'Failed to delete'); }
  };

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all';

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-40" />
        <div className="h-12 bg-gray-200 rounded" />
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-gray-200 rounded" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-[slideUp_200ms_ease-out]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Drivers & Safety Profiles</h1>
          <p className="text-sm text-gray-500 mt-1">Manage drivers, licenses, and safety scores</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-all hover:scale-[1.02]">
          <Plus size={16} /> Add Driver
        </button>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterStatus('')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!filterStatus ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          All
        </button>
        {DRIVER_STATUSES.map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filterStatus === s ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {formatStatus(s)}
          </button>
        ))}
      </div>

      {/* Table */}
      {drivers.length === 0 ? (
        <EmptyState title="No drivers" message="Add your first driver to get started." icon={<Users size={28} className="text-gray-400" />} />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {['Name', 'License No.', 'Category', 'Expiry', 'Contact', 'Compliance %', 'Safety Score', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.id} className="border-b border-gray-50 hover:bg-amber-50/40 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{d.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{d.licenseNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{d.licenseCategory}</td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 text-sm ${isExpired(d.licenseExpiryDate) ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                        {isExpired(d.licenseExpiryDate) && <AlertTriangle size={13} className="text-red-500" />}
                        {new Date(d.licenseExpiryDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{d.contactNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{d.tripCompliancePct}%</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-semibold ${d.safetyScore >= 80 ? 'text-green-600' : d.safetyScore >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {d.safetyScore}
                      </span>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-all"><Pencil size={14} /></button>
                        <button onClick={() => setDeleteId(d.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"><Trash2 size={14} /></button>
                      </div>
                    </td>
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
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Rajesh Kumar" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">License Number</label>
              <input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} className={inputClass} placeholder="DL-1234567890" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Category</label>
              <select value={form.licenseCategory} onChange={(e) => setForm({ ...form, licenseCategory: e.target.value })} className={inputClass + ' bg-white'}>
                <option value="LMV">LMV</option>
                <option value="HMV">HMV</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">License Expiry</label>
              <input type="date" value={form.licenseExpiryDate} onChange={(e) => setForm({ ...form, licenseExpiryDate: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Contact Number</label>
              <input value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} className={inputClass} placeholder="+91 98765 43210" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Safety Score</label>
              <input type="number" value={form.safetyScore} onChange={(e) => setForm({ ...form, safetyScore: e.target.value })} className={inputClass} min="0" max="100" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass + ' bg-white'}>
                {DRIVER_STATUSES.map(s => <option key={s} value={s}>{formatStatus(s)}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-all disabled:opacity-50">
              {saving ? 'Saving...' : editingId ? 'Update' : 'Add Driver'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Driver">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-6">Are you sure you want to delete this driver? This action cannot be undone.</p>
          <div className="flex justify-center gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all">Cancel</button>
            <button onClick={handleDelete} className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-all">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
