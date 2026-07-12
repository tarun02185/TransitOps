'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { FuelLog, Expense, Vehicle, Trip } from '@/types';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { Plus, Fuel, Receipt } from 'lucide-react';
import { toast } from 'sonner';

export default function FuelExpensesPage() {
  const { token, user } = useAuth();
  const [tab, setTab] = useState<'fuel' | 'expenses'>('fuel');
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [fuelModal, setFuelModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);
  const [fuelForm, setFuelForm] = useState({ vehicleId: '', liters: '', cost: '', fuelDate: '' });
  const [expenseForm, setExpenseForm] = useState({ tripId: '', vehicleId: '', tollCost: '', otherCost: '', maintenanceCost: '', description: '' });
  const [saving, setSaving] = useState(false);

  const role = user?.role || 'dispatcher';
  const canManage = role === 'fleet_manager';

  const fetchData = useCallback(async () => {
    if (!token) return;
    try {
      const [fRes, eRes, vRes, tRes] = await Promise.all([
        api<{ data: FuelLog[] }>('/fuel-logs', { token }),
        api<{ data: Expense[] }>('/expenses', { token }),
        api<{ data: Vehicle[] }>('/vehicles', { token }),
        api<{ data: Trip[] }>('/trips', { token }),
      ]);
      setFuelLogs(fRes.data);
      setExpenses(eRes.data);
      setVehicles(vRes.data);
      setTrips(tRes.data);
    } catch { /* silent */ }
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalFuelCost = fuelLogs.reduce((sum, l) => sum + l.cost, 0);
  const totalExpenseCost = expenses.reduce((sum, e) => sum + e.tollCost + e.otherCost + e.maintenanceCost, 0);
  const totalOperationalCost = totalFuelCost + totalExpenseCost;

  const handleAddFuel = async () => {
    setSaving(true);
    try {
      await api('/fuel-logs', {
        method: 'POST', token: token!,
        body: { ...fuelForm, liters: parseFloat(fuelForm.liters) || 0, cost: parseFloat(fuelForm.cost) || 0 },
      });
      toast.success('Fuel log added');
      setFuelModal(false);
      setFuelForm({ vehicleId: '', liters: '', cost: '', fuelDate: '' });
      fetchData();
    } catch (err: any) { toast.error(err.message || 'Failed'); }
    setSaving(false);
  };

  const handleAddExpense = async () => {
    setSaving(true);
    try {
      await api('/expenses', {
        method: 'POST', token: token!,
        body: {
          ...expenseForm,
          tollCost: parseFloat(expenseForm.tollCost) || 0,
          otherCost: parseFloat(expenseForm.otherCost) || 0,
          maintenanceCost: parseFloat(expenseForm.maintenanceCost) || 0,
        },
      });
      toast.success('Expense added');
      setExpenseModal(false);
      setExpenseForm({ tripId: '', vehicleId: '', tollCost: '', otherCost: '', maintenanceCost: '', description: '' });
      fetchData();
    } catch (err: any) { toast.error(err.message || 'Failed'); }
    setSaving(false);
  };

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all dark:text-white';

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded w-56" />
        <div className="h-12 bg-gray-200 dark:bg-slate-800 rounded" />
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-gray-200 dark:bg-slate-800 rounded" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-[slideUp_200ms_ease-out]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Fuel & Expense Management</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">Track fuel consumption and operational expenses</p>
        </div>
        {canManage && (
          <button
            onClick={() => tab === 'fuel' ? setFuelModal(true) : setExpenseModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 hover:brightness-105 text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98]"
          >
            <Plus size={16} /> {tab === 'fuel' ? 'Log Fuel' : 'Add Expense'}
          </button>
        )}
      </div>

      {/* Total Cost */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl p-5 text-white">
        <p className="text-sm font-medium opacity-90">Total Operational Cost</p>
        <p className="text-3xl font-bold mt-1">₹{totalOperationalCost.toLocaleString()}</p>
        <div className="flex gap-6 mt-2 text-sm opacity-80">
          <span>Fuel: ₹{totalFuelCost.toLocaleString()}</span>
          <span>Expenses: ₹{totalExpenseCost.toLocaleString()}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 rounded-lg p-1 w-fit">
        <button onClick={() => setTab('fuel')} className={`px-5 py-2 rounded-md text-sm font-medium transition-all ${tab === 'fuel' ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'}`}>
          <span className="flex items-center gap-2"><Fuel size={14} /> Fuel Logs</span>
        </button>
        <button onClick={() => setTab('expenses')} className={`px-5 py-2 rounded-md text-sm font-medium transition-all ${tab === 'expenses' ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'}`}>
          <span className="flex items-center gap-2"><Receipt size={14} /> Other Expenses</span>
        </button>
      </div>

      {/* Tables */}
      {tab === 'fuel' ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          {fuelLogs.length === 0 ? (
            <EmptyState title="No fuel logs" message="Log your first fuel entry." icon={<Fuel size={28} className="text-gray-400" />} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[#243244]">
                    {['Vehicle', 'Date', 'Liters', 'Fuel Cost'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fuelLogs.map((log) => (
                    <tr key={log.id} className="border-b border-gray-50 dark:border-slate-800 bg-white dark:bg-[#1F2937] hover:bg-amber-50/40 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-slate-300">{log.vehicle?.registrationNumber || '—'}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{new Date(log.fuelDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-400">{log.liters}L</td>
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">₹{log.cost.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
          {expenses.length === 0 ? (
            <EmptyState title="No expenses" message="Add your first expense record." icon={<Receipt size={28} className="text-gray-400" />} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[#243244]">
                    {['Trip', 'Vehicle', 'Toll', 'Other', 'Maint/Licenses', 'Total', 'Description'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((e) => (
                    <tr key={e.id} className="border-b border-gray-50 dark:border-slate-800 bg-white dark:bg-[#1F2937] hover:bg-amber-50/40 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gray-600 dark:text-slate-400">{e.trip?.tripCode || '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-slate-300">{e.vehicle?.registrationNumber || '—'}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-400">₹{e.tollCost.toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-400">₹{e.otherCost.toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-400">₹{e.maintenanceCost.toLocaleString()}</td>
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">₹{(e.tollCost + e.otherCost + e.maintenanceCost).toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-slate-500 text-xs">{e.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Fuel Modal */}
      <Modal isOpen={fuelModal} onClose={() => setFuelModal(false)} title="Log Fuel">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Vehicle</label>
            <select value={fuelForm.vehicleId} onChange={(e) => setFuelForm({ ...fuelForm, vehicleId: e.target.value })} className={inputClass}>
              <option value="">Select vehicle</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.registrationNumber} — {v.nameModel}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Liters</label>
              <input type="number" value={fuelForm.liters} onChange={(e) => setFuelForm({ ...fuelForm, liters: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Cost (₹)</label>
              <input type="number" value={fuelForm.cost} onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Date</label>
            <input type="date" value={fuelForm.fuelDate} onChange={(e) => setFuelForm({ ...fuelForm, fuelDate: e.target.value })} className={inputClass} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button onClick={() => setFuelModal(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button onClick={handleAddFuel} disabled={saving} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 hover:brightness-105 text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50">
              {saving ? 'Saving...' : 'Log Fuel'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Expense Modal */}
      <Modal isOpen={expenseModal} onClose={() => setExpenseModal(false)} title="Add Expense">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Trip</label>
              <select value={expenseForm.tripId} onChange={(e) => setExpenseForm({ ...expenseForm, tripId: e.target.value })} className={inputClass}>
                <option value="">Select trip (optional)</option>
                {trips.map(t => <option key={t.id} value={t.id}>{t.tripCode} — {t.source} → {t.destination}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Vehicle</label>
              <select value={expenseForm.vehicleId} onChange={(e) => setExpenseForm({ ...expenseForm, vehicleId: e.target.value })} className={inputClass}>
                <option value="">Select vehicle</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.registrationNumber}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Toll (₹)</label>
              <input type="number" value={expenseForm.tollCost} onChange={(e) => setExpenseForm({ ...expenseForm, tollCost: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Other (₹)</label>
              <input type="number" value={expenseForm.otherCost} onChange={(e) => setExpenseForm({ ...expenseForm, otherCost: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Maint (₹)</label>
              <input type="number" value={expenseForm.maintenanceCost} onChange={(e) => setExpenseForm({ ...expenseForm, maintenanceCost: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Description</label>
            <input value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} className={inputClass} placeholder="Optional description" />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button onClick={() => setExpenseModal(false)} className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button onClick={handleAddExpense} disabled={saving} className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 hover:brightness-105 text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Expense'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
