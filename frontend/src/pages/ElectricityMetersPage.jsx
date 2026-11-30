import React, { useState, useEffect } from 'react';
import { PageHeader, Card, StatusBadge } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Zap, Plus, Cpu, RefreshCw, Edit2, PowerOff, CheckCircle2 } from 'lucide-react';

export default function ElectricityMetersPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [meters, setMeters] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMeter, setEditingMeter] = useState(null);
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    meterId: '',
    name: '',
    building: '',
    floor: '',
    thresholdLimit: 400,
    model: 'Schneider IEM3255',
    communicationProtocol: 'Modbus',
    status: 'Active',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [mRes, bRes, fRes] = await Promise.all([
        api.get('/meters?meterType=Electricity'),
        api.get('/buildings'),
        api.get('/floors'),
      ]);
      if (mRes.data?.success) setMeters(mRes.data.data);
      if (bRes.data?.success) setBuildings(bRes.data.data);
      if (fRes.data?.success) setFloors(fRes.data.data);

      if (bRes.data?.data?.length > 0) {
        setFormData((prev) => ({ ...prev, building: bRes.data.data[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load electricity meters:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const openAddModal = () => {
    setEditingMeter(null);
    setFormData({
      meterId: `EM-${Math.floor(100 + Math.random() * 900)}`,
      name: 'Academic Sub-Feeder',
      building: buildings[0]?._id || '',
      floor: floors[0]?._id || '',
      thresholdLimit: 450,
      model: 'Schneider IEM3255',
      communicationProtocol: 'Modbus',
      status: 'Active',
    });
    setShowModal(true);
  };

  const openEditModal = (meter) => {
    setEditingMeter(meter);
    setFormData({
      meterId: meter.meterId,
      name: meter.name,
      building: meter.building?._id || meter.building,
      floor: meter.floor?._id || meter.floor || '',
      thresholdLimit: meter.thresholdLimit || 500,
      model: meter.model || 'Smart Modbus Sensor',
      communicationProtocol: meter.communicationProtocol || 'Modbus',
      status: meter.status || 'Active',
    });
    setShowModal(true);
  };

  const handleToggleDeactivate = async (meter) => {
    const newStatus = meter.status === 'Active' ? 'Offline' : 'Active';
    try {
      await api.put(`/meters/${meter._id}`, { status: newStatus });
      showToast(`Meter ${meter.meterId} marked as ${newStatus}.`);
      loadData();
    } catch (err) {
      alert('Failed to update meter status');
    }
  };

  const handleSaveMeter = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        meterType: 'Electricity',
        unitOfMeasurement: 'kWh',
        thresholdLimit: Number(formData.thresholdLimit),
      };

      if (editingMeter) {
        await api.put(`/meters/${editingMeter._id}`, payload);
        showToast('Electricity meter updated successfully!');
      } else {
        await api.post('/meters', payload);
        showToast('Electricity meter registered successfully!');
      }

      setShowModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Operation failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Electricity Meters"
        description="High-precision digital 3-phase and sub-meter nodes with threshold limit triggers (MongoDB Connected)."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            {(isAdmin || isFacilityManager) && (
              <button
                onClick={openAddModal}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Register Electricity Meter</span>
              </button>
            )}
          </div>
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* Grid of Electricity Meters */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
        </div>
      ) : meters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
          No electricity meters found. Click "Register Electricity Meter" to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {meters.map((meter) => (
            <Card key={meter._id} className="relative overflow-hidden border-slate-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                    <Zap className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{meter.name}</h4>
                    <span className="font-mono text-[11px] text-slate-400 font-bold">{meter.meterId}</span>
                  </div>
                </div>
                <StatusBadge status={meter.status} />
              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-3.5">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  Latest Cumulative Reading
                </span>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {meter.lastReading?.value?.toLocaleString() || 0} <span className="text-xs font-semibold text-slate-500">kWh</span>
                </p>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Building:</span>
                  <span className="font-semibold text-slate-800">{meter.building?.name || 'Main Campus'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Floor:</span>
                  <span className="font-medium text-slate-800">{meter.floor?.floorName || 'General Level'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Spike Threshold Limit:</span>
                  <span className="font-bold text-amber-600">{meter.thresholdLimit} kWh</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Telemetry Protocol:</span>
                  <span className="font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-bold">
                    {meter.communicationProtocol}
                  </span>
                </div>
              </div>

              {(isAdmin || isFacilityManager) && (
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <button
                    onClick={() => openEditModal(meter)}
                    className="flex items-center gap-1 font-semibold text-emerald-600 hover:underline cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit Config</span>
                  </button>
                  <button
                    onClick={() => handleToggleDeactivate(meter)}
                    className={`flex items-center gap-1 font-semibold cursor-pointer ${
                      meter.status === 'Active' ? 'text-rose-500 hover:underline' : 'text-emerald-600 hover:underline'
                    }`}
                  >
                    <PowerOff className="h-3.5 w-3.5" />
                    <span>{meter.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Meter Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">
              {editingMeter ? 'Edit Electricity Meter' : 'Register New Electricity Meter'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Configure sub-meter identifier and threshold alerts.</p>

            <form onSubmit={handleSaveMeter} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Meter ID</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingMeter}
                    value={formData.meterId}
                    onChange={(e) => setFormData({ ...formData, meterId: e.target.value })}
                    placeholder="e.g. EM-105"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-mono uppercase disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Meter Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Server Room Incomer"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Assign to Building</label>
                <select
                  required
                  value={formData.building}
                  onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                >
                  {buildings.map((b) => (
                    <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Assign to Floor (Optional)</label>
                <select
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                >
                  <option value="">-- No specific floor --</option>
                  {floors.map((f) => (
                    <option key={f._id} value={f._id}>{f.floorName} ({f.building?.name || 'Building'})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Threshold Limit (kWh)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.thresholdLimit}
                    onChange={(e) => setFormData({ ...formData, thresholdLimit: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-bold text-amber-600"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Protocol</label>
                  <select
                    value={formData.communicationProtocol}
                    onChange={(e) => setFormData({ ...formData, communicationProtocol: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  >
                    <option value="Modbus">Modbus RS485</option>
                    <option value="MQTT">MQTT Broker</option>
                    <option value="HTTP">HTTP Gateway</option>
                    <option value="Pulse">Digital Pulse</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  {editingMeter ? 'Update Meter' : 'Save Meter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
