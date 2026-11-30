import React, { useState, useEffect } from 'react';
import { PageHeader, Card, StatusBadge } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Droplets, Plus, RefreshCw, Edit2, PowerOff, CheckCircle2 } from 'lucide-react';

export default function WaterMetersPage() {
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
    thresholdLimit: 4500,
    model: 'Ultrasonic Flow TUF-2000',
    communicationProtocol: 'Pulse',
    status: 'Active',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [mRes, bRes, fRes] = await Promise.all([
        api.get('/meters?meterType=Water'),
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
      console.error('Failed to load water meters:', err);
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
      meterId: `WM-${Math.floor(200 + Math.random() * 800)}`,
      name: 'Hostel Tank Flow Meter',
      building: buildings[0]?._id || '',
      floor: floors[0]?._id || '',
      thresholdLimit: 5000,
      model: 'Ultrasonic Flow TUF-2000',
      communicationProtocol: 'Pulse',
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
      thresholdLimit: meter.thresholdLimit || 5000,
      model: meter.model || 'Ultrasonic Sensor',
      communicationProtocol: meter.communicationProtocol || 'Pulse',
      status: meter.status || 'Active',
    });
    setShowModal(true);
  };

  const handleToggleDeactivate = async (meter) => {
    const newStatus = meter.status === 'Active' ? 'Offline' : 'Active';
    try {
      await api.put(`/meters/${meter._id}`, { status: newStatus });
      showToast(`Water meter ${meter.meterId} marked as ${newStatus}.`);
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
        meterType: 'Water',
        unitOfMeasurement: 'Liters',
        thresholdLimit: Number(formData.thresholdLimit),
      };

      if (editingMeter) {
        await api.put(`/meters/${editingMeter._id}`, payload);
        showToast('Water meter updated successfully!');
      } else {
        await api.post('/meters', payload);
        showToast('Water meter registered successfully!');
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
        title="Smart Water Flow Meters"
        description="Ultrasonic and electromagnetic flow sensors monitoring campus water intake and leakages (MongoDB Connected)."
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
                className="flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-sky-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Register Water Meter</span>
              </button>
            )}
          </div>
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs font-bold text-sky-800">
          <CheckCircle2 className="h-4 w-4 text-sky-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* Grid of Water Meters */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-sky-600 border-t-transparent" />
        </div>
      ) : meters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
          No water meters found. Click "Register Water Meter" to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {meters.map((meter) => (
            <Card key={meter._id} className="relative overflow-hidden border-slate-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                    <Droplets className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{meter.name}</h4>
                    <span className="font-mono text-[11px] text-slate-400 font-bold">{meter.meterId}</span>
                  </div>
                </div>
                <StatusBadge status={meter.status} />
              </div>

              <div className="mt-5 rounded-xl bg-sky-50/50 p-3.5 border border-sky-100/60">
                <span className="text-[11px] font-medium text-sky-800 uppercase tracking-wider">
                  Total Volume Dispensed
                </span>
                <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {meter.lastReading?.value?.toLocaleString() || 0} <span className="text-xs font-semibold text-slate-500">Liters</span>
                </p>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Building:</span>
                  <span className="font-semibold text-slate-800">{meter.building?.name || 'Main Campus'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Floor:</span>
                  <span className="font-medium text-slate-800">{meter.floor?.floorName || 'General Flow'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Leakage Threshold Limit:</span>
                  <span className="font-bold text-sky-700">{meter.thresholdLimit?.toLocaleString()} L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Interface Protocol:</span>
                  <span className="font-mono text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded font-bold">
                    {meter.communicationProtocol}
                  </span>
                </div>
              </div>

              {(isAdmin || isFacilityManager) && (
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <button
                    onClick={() => openEditModal(meter)}
                    className="flex items-center gap-1 font-semibold text-sky-600 hover:underline cursor-pointer"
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
              {editingMeter ? 'Edit Water Meter' : 'Register New Water Flow Meter'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Configure flow sensor node and leakage threshold trigger.</p>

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
                    placeholder="e.g. WM-205"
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
                    placeholder="e.g. Borewell Pump 2"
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
                  <label className="font-semibold text-slate-700">Leakage Threshold (Liters)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.thresholdLimit}
                    onChange={(e) => setFormData({ ...formData, thresholdLimit: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-bold text-sky-700"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Sensor Protocol</label>
                  <select
                    value={formData.communicationProtocol}
                    onChange={(e) => setFormData({ ...formData, communicationProtocol: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  >
                    <option value="Pulse">Digital Pulse (Reed)</option>
                    <option value="Modbus">Modbus RS485</option>
                    <option value="LoRaWAN">LoRaWAN Long Range</option>
                    <option value="MQTT">MQTT Broker</option>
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
                  className="rounded-xl bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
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
