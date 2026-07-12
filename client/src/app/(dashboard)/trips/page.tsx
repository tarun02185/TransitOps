'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Trip, Vehicle, Driver, formatStatus } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { Plus, Play, CheckCircle2, XCircle, Route, AlertTriangle, Download } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/utils/pdfExport';

const EMPTY_FORM = {
  source: '', destination: '', vehicleId: '', driverId: '',
  cargoWeightKg: '', plannedDistanceKm: '', eta: '', notes: '', revenue: '',
};

function TripStepper({ status }: { status: string }) {
  const steps = ['Draft', 'Dispatched', 'Completed'];
  const isCancelled = status === 'Cancelled';
  const currentIdx = isCancelled ? 1 : steps.indexOf(status);

  return (
    <div className="flex items-center gap-1 text-xs">
      {steps.map((step, i) => {
        const isDone = i < currentIdx;
        const isCurrent = i === currentIdx && !isCancelled;
        return (
          <div key={step} className="flex items-center gap-1">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
              ${isDone ? 'bg-green-500 text-white' : isCurrent ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-slate-400'}`}>
              {isDone ? '✓' : i + 1}
            </div>
            <span className={`${isDone ? 'text-green-600' : isCurrent ? 'text-blue-600 font-medium' : 'text-gray-400 dark:text-slate-500'}`}>{step}</span>
            {i < steps.length - 1 && <div className={`w-6 h-0.5 ${isDone ? 'bg-green-400' : 'bg-gray-200 dark:bg-slate-700'}`} />}
          </div>
        );
      })}
      {isCancelled && (
        <>
          <div className="w-6 h-0.5 bg-red-300" />
          <div className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] font-bold">✗</div>
          <span className="text-red-600 font-medium">Cancelled</span>
        </>
      )}
    </div>
  );
}

export default function TripsPage() {
  const { token, user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([]);
  const [availableDrivers, setAvailableDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [completeModal, setCompleteModal] = useState<string | null>(null);
  const [cancelModal, setCancelModal] = useState<string | null>(null);
  const [completeForm, setCompleteForm] = useState({ finalOdometerKm: '', fuelConsumedLiters: '' });
  const [selectedCapacity, setSelectedCapacity] = useState<number | null>(null);

  const role = user?.role || 'dispatcher';
  const canManage = role === 'dispatcher' || role === 'fleet_manager';
  const isSupervisory = role === 'fleet_manager';

  const fetchTrips = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api<{ data: Trip[] }>('/trips', { token });
      setTrips(res.data);
    } catch { /* silent */ }
    setLoading(false);
  }, [token]);

  const fetchAvailable = useCallback(async () => {
    if (!token) return;
    try {
      const [vRes, dRes] = await Promise.all([
        api<{ data: Vehicle[] }>('/vehicles/available', { token }),
        api<{ data: Driver[] }>('/drivers/available', { token }),
      ]);
      setAvailableVehicles(vRes.data);
      setAvailableDrivers(dRes.data);
    } catch { /* silent */ }
  }, [token]);

  useEffect(() => { fetchTrips(); fetchAvailable(); }, [fetchTrips, fetchAvailable]);

  const handleVehicleSelect = (vehicleId: string) => {
    setForm({ ...form, vehicleId });
    const v = availableVehicles.find(v => v.id === vehicleId);
    setSelectedCapacity(v ? v.maxLoadCapacityKg : null);
  };

  const cargoOverCapacity = selectedCapacity !== null && parseFloat(form.cargoWeightKg) > selectedCapacity;

  const handleCreate = async () => {
    setCreating(true);
    try {
      const body = {
        ...form,
        cargoWeightKg: parseFloat(form.cargoWeightKg) || 0,
        plannedDistanceKm: parseFloat(form.plannedDistanceKm) || 0,
        revenue: form.revenue ? parseFloat(form.revenue) : undefined,
      };
      await api('/trips', { method: 'POST', body, token: token! });
      toast.success('Trip created');
      setForm(EMPTY_FORM);
      setSelectedCapacity(null);
      fetchTrips();
      fetchAvailable();
    } catch (err: any) { toast.error(err.message || 'Failed to create trip'); }
    setCreating(false);
  };

  const handleDispatch = async (id: string) => {
    try {
      await api(`/trips/${id}/dispatch`, { method: 'POST', token: token! });
      toast.success('Trip dispatched');
      fetchTrips();
      fetchAvailable();
    } catch (err: any) { toast.error(err.message || 'Failed to dispatch'); }
  };

  const handleComplete = async () => {
    if (!completeModal) return;
    try {
      await api(`/trips/${completeModal}/complete`, {
        method: 'POST', token: token!,
        body: {
          finalOdometerKm: parseFloat(completeForm.finalOdometerKm) || 0,
          fuelConsumedLiters: parseFloat(completeForm.fuelConsumedLiters) || 0,
        },
      });
      toast.success('Trip completed');
      setCompleteModal(null);
      setCompleteForm({ finalOdometerKm: '', fuelConsumedLiters: '' });
      fetchTrips();
      fetchAvailable();
    } catch (err: any) { toast.error(err.message || 'Failed to complete'); }
  };

  const handleCancel = async () => {
    if (!cancelModal) return;
    try {
      await api(`/trips/${cancelModal}/cancel`, { method: 'POST', token: token! });
      toast.success('Trip cancelled');
      setCancelModal(null);
      fetchTrips();
      fetchAvailable();
    } catch (err: any) { toast.error(err.message || 'Failed to cancel'); }
  };

  const exportPDF = () => {
    if (trips.length === 0) return;
    const rows = trips.map(t => [
      t.tripCode,
      t.source,
      t.destination,
      t.vehicle?.registrationNumber || 'N/A',
      t.driver?.name || 'N/A',
      t.status
    ]);
    exportTableToPDF('Trips Management', ['Trip Code', 'Source', 'Destination', 'Vehicle', 'Driver', 'Status'], rows, 'transitops_trips.pdf');
  };

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15 transition-all dark:text-white';

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded w-40" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 h-96 bg-gray-200 dark:bg-slate-800 rounded-xl" />
          <div className="lg:col-span-3 h-96 bg-gray-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-[slideUp_200ms_ease-out]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Trip Dispatcher</h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-2">Create, dispatch, and manage trips</p>
        </div>
        <button onClick={exportPDF} className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-slate-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-200 active:scale-[0.98] self-start md:self-auto">
          <Download size={16} /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Panel — Create Trip Form */}
        {canManage && (
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Plus size={18} className="text-amber-500" /> Create Trip
                </span>
                {isSupervisory && <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-purple-100 text-purple-700">Supervisory</span>}
              </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Source</label>
                <input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className={inputClass} placeholder="Mumbai" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Destination</label>
                <input value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className={inputClass} placeholder="Pune" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Vehicle (Available)</label>
                <select value={form.vehicleId} onChange={(e) => handleVehicleSelect(e.target.value)} className={inputClass + ' bg-white'}>
                  <option value="">Select vehicle</option>
                  {availableVehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.registrationNumber} — {v.nameModel} ({v.maxLoadCapacityKg}kg)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Driver (Available)</label>
                <select value={form.driverId} onChange={(e) => setForm({ ...form, driverId: e.target.value })} className={inputClass + ' bg-white'}>
                  <option value="">Select driver</option>
                  {availableDrivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name} — {d.licenseCategory}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Cargo (kg)</label>
                  <input type="number" value={form.cargoWeightKg} onChange={(e) => setForm({ ...form, cargoWeightKg: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Distance (km)</label>
                  <input type="number" value={form.plannedDistanceKm} onChange={(e) => setForm({ ...form, plannedDistanceKm: e.target.value })} className={inputClass} />
                </div>
              </div>

              {/* Capacity Validation */}
              {selectedCapacity !== null && form.cargoWeightKg && (
                <div className={`p-3 rounded-lg border text-sm ${cargoOverCapacity ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
                  {cargoOverCapacity ? (
                    <span className="flex items-center gap-2"><AlertTriangle size={14} /> Cargo {form.cargoWeightKg}kg exceeds capacity {selectedCapacity}kg!</span>
                  ) : (
                    <span>✓ Cargo {form.cargoWeightKg}kg within capacity {selectedCapacity}kg</span>
                  )}
                </div>
              )}

              <button
                onClick={handleCreate}
                disabled={creating || cargoOverCapacity}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 hover:brightness-105 text-white text-sm font-medium rounded-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create Trip'}
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Right Panel — Live Board */}
        <div className={`space-y-4 ${canManage ? 'lg:col-span-3' : 'lg:col-span-5'}`}>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Live Board</h2>
          {trips.length === 0 ? (
            <EmptyState title="No trips" message="Create your first trip." icon={<Route size={28} className="text-gray-400" />} />
          ) : (
            <div className="space-y-3">
              {trips.map(trip => (
                <div key={trip.id} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-4 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] transition-all duration-200">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="font-mono text-xs text-amber-600 font-semibold">{trip.tripCode}</span>
                      <p className="text-sm font-medium text-gray-800 dark:text-slate-200 mt-0.5">{trip.source} → {trip.destination}</p>
                    </div>
                    <StatusBadge status={trip.status} />
                  </div>
                  <div className="text-xs text-gray-500 space-y-1 mb-3">
                    <p>🚛 {trip.vehicle?.nameModel || '—'} · 👤 {trip.driver?.name || '—'}</p>
                    <p>📦 {trip.cargoWeightKg}kg · 📏 {trip.plannedDistanceKm}km</p>
                  </div>
                  <TripStepper status={trip.status} />

                  {/* Actions */}
                  {canManage && (
                    <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
                      {trip.status === 'Draft' && (
                        <button onClick={() => handleDispatch(trip.id)} className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-all duration-200 active:scale-[0.98]">
                          <Play size={12} /> Dispatch
                        </button>
                      )}
                      {trip.status === 'Dispatched' && (
                        <button onClick={() => setCompleteModal(trip.id)} className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-all duration-200 active:scale-[0.98]">
                          <CheckCircle2 size={12} /> Complete
                        </button>
                      )}
                      {(trip.status === 'Draft' || trip.status === 'Dispatched') && (
                        <button onClick={() => setCancelModal(trip.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-all duration-200 active:scale-[0.98]">
                          <XCircle size={12} /> Cancel
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Complete Trip Modal */}
      <Modal isOpen={!!completeModal} onClose={() => setCompleteModal(null)} title="Complete Trip">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Final Odometer (km)</label>
            <input type="number" value={completeForm.finalOdometerKm} onChange={(e) => setCompleteForm({ ...completeForm, finalOdometerKm: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wider">Fuel Consumed (liters)</label>
            <input type="number" value={completeForm.fuelConsumedLiters} onChange={(e) => setCompleteForm({ ...completeForm, fuelConsumedLiters: e.target.value })} className={inputClass} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
            <button onClick={() => setCompleteModal(null)} className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-all">Cancel</button>
            <button onClick={handleComplete} className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-all">Complete Trip</button>
          </div>
        </div>
      </Modal>

      {/* Cancel Trip Modal */}
      <Modal isOpen={!!cancelModal} onClose={() => setCancelModal(null)} title="Cancel Trip">
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-slate-300 mb-2">Are you sure you want to cancel this trip?</p>
          <p className="text-xs text-gray-400 mb-6">The vehicle and driver will be restored to &quot;Available&quot; status.</p>
          <div className="flex justify-center gap-3">
            <button onClick={() => setCancelModal(null)} className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-300 dark:border-slate-700 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-all">No, Keep Trip</button>
            <button onClick={handleCancel} className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-all">Yes, Cancel Trip</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
