'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Vehicle, VEHICLE_TYPES, VEHICLE_STATUSES, formatStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { Plus, Pencil, Trash2, Search, Truck, Download } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/utils/pdfExport';

const EMPTY_FORM = {
  registrationNumber: '', nameModel: '', type: 'Truck', maxLoadCapacityKg: '',
  odometerKm: '', acquisitionCost: '', status: 'Available', region: '',
};

export default function FleetPage() {
  const { token, user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  
  const role = user?.role || 'dispatcher';
  const canManage = role === 'fleet_manager';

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


  const exportPDF = () => {
    if (vehicles.length === 0) return;
    const rows = vehicles.map(v => [
      v.registrationNumber,
      v.nameModel,
      v.type,
      v.maxLoadCapacityKg.toString(),
      v.odometerKm.toString(),
      v.status
    ]);
    exportTableToPDF('Vehicle Registry', ['Reg. No.', 'Name / Model', 'Type', 'Capacity (kg)', 'Odometer (km)', 'Status'], rows, 'transitops_fleet.pdf');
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Vehicle Registry</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">Manage your fleet vehicles</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={exportPDF} className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-200 active:scale-[0.98]">
            <Download size={16} /> Export PDF
          </button>
          {canManage && (
            <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 hover:brightness-105 text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98] shadow-sm">
              <Plus size={16} /> Add Vehicle
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center bg-gray-50 dark:bg-slate-800 rounded-xl px-4 py-3 border border-gray-200 dark:border-slate-700">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-slate-200 focus:border-amber-500">
          <option value="">All Types</option>
          {VEHICLE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-slate-200 focus:border-amber-500">
          <option value="">All Status</option>
          {VEHICLE_STATUSES.map(s => <option key={s} value={s}>{formatStatus(s)}</option>)}
        </select>
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search registration no..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15"
          />
        </div>
      </div>

      {/* Table */}
      {vehicles.length === 0 ? (
        <EmptyState title="No vehicles" message="Add your first vehicle to get started." icon={<Truck size={28} className="text-gray-400" />} />
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#243244]">
                  {['Reg. No.', 'Name / Model', 'Type', 'Capacity (kg)', 'Odometer (km)', 'Acq. Cost', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-300 uppercase tracking-wider">{h}</th>
                  ))}
                  {canManage && <th className="text-left px-4 py-3 text-xs font-semibold text-white uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} onClick={() => openEdit(v)} className="border-b border-gray-50 dark:border-slate-800 bg-white dark:bg-[#1F2937] hover:bg-amber-50/40 dark:hover:bg-slate-700/50 cursor-pointer transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-800 dark:text-slate-200">{v.registrationNumber}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-slate-300">{v.nameModel}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{v.type}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{v.maxLoadCapacityKg.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{v.odometerKm.toLocaleString()}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-slate-400">₹{v.acquisitionCost.toLocaleString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
                    {canManage && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg text-gray-400 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all"><Pencil size={14} /></button>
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
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-lg transition-all shadow-sm disabled:opacity-50">
              {saving ? 'Saving...' : editingId ? 'Update' : 'Add Vehicle'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
