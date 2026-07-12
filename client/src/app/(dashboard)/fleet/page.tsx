'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Vehicle, VEHICLE_TYPES, VEHICLE_STATUSES, formatStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { Plus, Pencil, Trash2, Search, Truck } from 'lucide-react';
import { toast } from 'sonner';

const EMPTY_FORM = {
  registrationNumber: '', nameModel: '', type: 'Truck', maxLoadCapacityKg: '',
  odometerKm: '', acquisitionCost: '', status: 'Available', region: '',
};

export default function FleetPage() {
  const { token } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchVehicles = useCallback(async () => {
    if (!token) return;
    try {
      const params: Record<string, string> = {};
      if (filterType) params.type = filterType;
      if (filterStatus) params.status = filterStatus;
      if (search) params.search = search;
      const res = await api<{ data: Vehicle[] }>('/vehicles', { token, params });
      setVehicles(res.data);
    } catch { /* silent */ }
    setLoading(false);
  }, [token, filterType, filterStatus, search]);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const openAdd = () => { setEditingId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (v: Vehicle) => {
    setEditingId(v.id);
    setForm({
      registrationNumber: v.registrationNumber, nameModel: v.nameModel, type: v.type,
      maxLoadCapacityKg: String(v.maxLoadCapacityKg), odometerKm: String(v.odometerKm),
      acquisitionCost: String(v.acquisitionCost), status: v.status, region: v.region || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const body = {
        ...form,
        maxLoadCapacityKg: parseFloat(form.maxLoadCapacityKg as string) || 0,
        odometerKm: parseFloat(form.odometerKm as string) || 0,
        acquisitionCost: parseFloat(form.acquisitionCost as string) || 0,
      };
      if (editingId) {
        await api(`/vehicles/${editingId}`, { method: 'PUT', body, token: token! });
        toast.success('Vehicle updated');
      } else {
        await api('/vehicles', { method: 'POST', body, token: token! });
        toast.success('Vehicle added');
      }
      setModalOpen(false);
      fetchVehicles();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api(`/vehicles/${deleteId}`, { method: 'DELETE', token: token! });
      toast.success('Vehicle deleted');
      setDeleteId(null);
      fetchVehicles();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    }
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Vehicle Registry</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your fleet vehicles</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-all hover:scale-[1.02]">
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:border-amber-500">
          <option value="">All Types</option>
          {VEHICLE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:border-amber-500">
          <option value="">All Status</option>
          {VEHICLE_STATUSES.map(s => <option key={s} value={s}>{formatStatus(s)}</option>)}
        </select>
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search registration no..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15"
          />
        </div>
      </div>

      {/* Table */}
      {vehicles.length === 0 ? (
        <EmptyState title="No vehicles" message="Add your first vehicle to get started." icon={<Truck size={28} className="text-gray-400" />} />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {['Reg. No.', 'Name / Model', 'Type', 'Capacity (kg)', 'Odometer (km)', 'Acq. Cost', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b border-gray-50 hover:bg-amber-50/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-800">{v.registrationNumber}</td>
                    <td className="px-4 py-3 text-gray-700">{v.nameModel}</td>
                    <td className="px-4 py-3 text-gray-600">{v.type}</td>
                    <td className="px-4 py-3 text-gray-600">{v.maxLoadCapacityKg.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-600">{v.odometerKm.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-600">₹{v.acquisitionCost.toLocaleString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-all"><Pencil size={14} /></button>
                        <button onClick={() => setDeleteId(v.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"><Trash2 size={14} /></button>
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
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Vehicle' : 'Add Vehicle'}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Registration Number</label>
            <input value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} className={inputClass} placeholder="KA-01-AB-1234" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Name / Model</label>
            <input value={form.nameModel} onChange={(e) => setForm({ ...form, nameModel: e.target.value })} className={inputClass} placeholder="Tata Ace" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass + ' bg-white'}>
                {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass + ' bg-white'}>
                {VEHICLE_STATUSES.map(s => <option key={s} value={s}>{formatStatus(s)}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Capacity (kg)</label>
              <input type="number" value={form.maxLoadCapacityKg} onChange={(e) => setForm({ ...form, maxLoadCapacityKg: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Odometer (km)</label>
              <input type="number" value={form.odometerKm} onChange={(e) => setForm({ ...form, odometerKm: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Acq. Cost (₹)</label>
              <input type="number" value={form.acquisitionCost} onChange={(e) => setForm({ ...form, acquisitionCost: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Region</label>
            <input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className={inputClass} placeholder="South Zone" />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-all disabled:opacity-50">
              {saving ? 'Saving...' : editingId ? 'Update' : 'Add Vehicle'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Vehicle">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-6">Are you sure you want to delete this vehicle? This action cannot be undone.</p>
          <div className="flex justify-center gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all">Cancel</button>
            <button onClick={handleDelete} className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-all">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
