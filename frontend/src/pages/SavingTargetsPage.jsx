import React, { useState, useEffect } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Target, Plus, CheckCircle2, TrendingDown, Sparkles } from 'lucide-react';

export default function SavingTargetsPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [targets, setTargets] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Electricity',
    targetReductionPercentage: 15,
    currentProgressPercentage: 10,
    deadline: '2026-12-31',
    estimatedFinancialSaving: '₹3,50,000',
    status: 'On Track',
    building: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [tRes, bRes] = await Promise.all([
        api.get('/targets'),
        api.get('/buildings'),
      ]);
      if (tRes.data?.success) setTargets(tRes.data.data);
      if (bRes.data?.success) setBuildings(bRes.data.data);
    } catch (err) {
      console.error('Failed to load targets:', err);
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

  const handleCreateTarget = async (e) => {
    e.preventDefault();
    try {
      await api.post('/targets', {
        ...formData,
        targetReductionPercentage: Number(formData.targetReductionPercentage),
        currentProgressPercentage: Number(formData.currentProgressPercentage),
        building: formData.building || null,
      });
      showToast('New saving target created successfully!');
      setShowModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Target creation failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Sustainability & Saving Targets"
        description="Institutional reduction goals for power consumption, peak load throttling and water conservation (MongoDB Connected)."
        actions={
          (isAdmin || isFacilityManager) && (
            <button
              onClick={() => {
                setFormData({
                  title: 'Hostel Night Standby Load Reduction',
                  category: 'Electricity',
                  targetReductionPercentage: 18,
                  currentProgressPercentage: 12,
                  deadline: '2026-12-31',
                  estimatedFinancialSaving: '₹2,80,000',
                  status: 'On Track',
                  building: buildings[0]?._id || '',
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Target</span>
            </button>
          )
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
        </div>
      ) : targets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
          No active saving targets found. Click "Create New Target" to define one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {targets.map((tgt) => {
            const progress = Math.min(
              100,
              Math.round((tgt.currentProgressPercentage / (tgt.targetReductionPercentage || 1)) * 100)
            );

            return (
              <Card key={tgt._id} className="relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      {tgt.category}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{tgt.title}</h3>
                    <span className="text-xs text-slate-400">
                      Target Deadline: {new Date(tgt.deadline).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-emerald-600">
                      {tgt.currentProgressPercentage}%
                    </span>
                    <span className="block text-[11px] font-semibold text-slate-400">
                      of {tgt.targetReductionPercentage}% Goal
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-5">
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                    <span>Progress to Target</span>
                    <span>{progress}% Achieved</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-600 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-semibold text-slate-700">{tgt.estimatedFinancialSaving}</span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                    {tgt.status}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Target Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Define Campus Conservation Goal</h3>
            <p className="text-xs text-slate-500 mt-1">Set target percentage reduction and projected financial savings.</p>

            <form onSubmit={handleCreateTarget} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Target Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Night HVAC load optimization"
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  >
                    <option value="Electricity">Electricity</option>
                    <option value="Water">Water</option>
                    <option value="Energy Efficiency">Energy Efficiency</option>
                    <option value="Carbon Reduction">Carbon Reduction</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Assign Building</label>
                  <select
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  >
                    <option value="">Campus-Wide (All)</option>
                    {buildings.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Target Reduction (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={formData.targetReductionPercentage}
                    onChange={(e) => setFormData({ ...formData, targetReductionPercentage: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-bold text-emerald-600"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Current Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={formData.currentProgressPercentage}
                    onChange={(e) => setFormData({ ...formData, currentProgressPercentage: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Target Deadline</label>
                  <input
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Projected Financial Savings</label>
                  <input
                    type="text"
                    required
                    value={formData.estimatedFinancialSaving}
                    onChange={(e) => setFormData({ ...formData, estimatedFinancialSaving: e.target.value })}
                    placeholder="e.g. ₹2,50,000"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold"
                  />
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
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
