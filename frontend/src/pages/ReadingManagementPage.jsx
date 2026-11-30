import React, { useState, useEffect } from 'react';
import { PageHeader, StatusBadge } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  Plus,
  Upload,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Zap,
  Droplets,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

export default function ReadingManagementPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [readings, setReadings] = useState([]);
  const [meters, setMeters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [notification, setNotification] = useState(null);
  const [csvSummary, setCsvSummary] = useState(null);

  // Manual Reading Form
  const [formData, setFormData] = useState({
    meterId: '',
    readingValue: '',
    dateTime: new Date().toISOString().slice(0, 16),
    voltage: 415,
    current: 45,
    powerFactor: 0.95,
    flowRate: 120,
    pressure: 3.0,
  });

  const [formError, setFormError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [rRes, mRes] = await Promise.all([
        api.get('/readings?limit=50'),
        api.get('/meters'),
      ]);
      if (rRes.data?.success) setReadings(rRes.data.data);
      if (mRes.data?.success) {
        setMeters(mRes.data.data);
        if (mRes.data.data.length > 0) {
          setFormData((prev) => ({ ...prev, meterId: mRes.data.data[0].meterId }));
        }
      }
    } catch (err) {
      console.error('Failed to load readings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCreateReading = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      const selectedMeter = meters.find((m) => m.meterId === formData.meterId.toUpperCase());
      const telemetry = {};
      if (selectedMeter?.meterType === 'Electricity') {
        telemetry.voltage = Number(formData.voltage);
        telemetry.current = Number(formData.current);
        telemetry.powerFactor = Number(formData.powerFactor);
      } else {
        telemetry.flowRate = Number(formData.flowRate);
        telemetry.pressure = Number(formData.pressure);
      }

      const res = await api.post('/readings', {
        meterId: formData.meterId,
        readingValue: Number(formData.readingValue),
        dateTime: formData.dateTime,
        telemetry,
      });

      if (res.data?.success) {
        if (res.data.data?.triggeredAlert) {
          showToast(`Reading recorded! Alert generated: Consumption exceeded threshold.`);
        } else {
          showToast(`Reading recorded successfully! Consumption: ${res.data.data.reading.calculatedConsumption} ${res.data.data.reading.unitOfMeasurement}`);
        }
        setShowAddModal(false);
        loadData();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to record reading');
    }
  };

  // Download Dynamic Sample CSV Template based on current meters in DB
  const handleDownloadTemplate = () => {
    let csvContent = "meterId,readingValue,dateTime,voltage,current,powerFactor,flowRate,pressure\n";

    if (meters && meters.length > 0) {
      meters.forEach((m) => {
        const nextVal = (m.lastReading?.value || 100) + 50;
        const nowIso = new Date().toISOString().slice(0, 19);
        if (m.meterType === 'Electricity') {
          csvContent += `${m.meterId},${nextVal},${nowIso},415,62,0.96,,\n`;
        } else {
          csvContent += `${m.meterId},${nextVal},${nowIso},,,,180,3.2\n`;
        }
      });
    } else {
      csvContent += "EM-101,84800,2026-11-29T18:00:00,415,64,0.96,,\n";
      csvContent += "WM-201,900500,2026-11-29T18:00:00,,,,175,3.2\n";
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sparkwatch_meter_readings_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV File parser and upload
  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result;
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length <= 1) {
          alert('CSV file appears empty or missing rows.');
          return;
        }

        // Extract headers and sanitize (remove quotes, carriage returns and spaces)
        const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));
        const rows = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
          if (values.length >= 2 && values[0]) {
            const rowObj = {};
            headers.forEach((h, idx) => {
              if (h) rowObj[h] = values[idx] || '';
            });
            rows.push(rowObj);
          }
        }

        const res = await api.post('/readings/import-csv', { rows });
        if (res.data?.success) {
          setCsvSummary(res.data.data);
          showToast(res.data.message);
          await loadData();
        }
      } catch (err) {
        alert(err.response?.data?.message || err.message || 'CSV Import failed');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const filteredReadings = readings.filter((r) => {
    const matchesSearch = r.meterId?.toLowerCase().includes(searchTerm.toLowerCase()) || r.meter?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || r.meterType === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meter Readings & CSV Ingestion"
        description="Validated meter cumulative readings, delta consumption calculations, spike detection and bulk CSV imports (MongoDB Connected)."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={loadData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs"
              title="Refresh readings table"
            >
              <RefreshCw className={`h-4 w-4 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Table</span>
            </button>
            <button
              onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs"
            >
              <Download className="h-4 w-4 text-emerald-600" />
              <span>Sample CSV Template</span>
            </button>
            {(isAdmin || isFacilityManager) && (
              <>
                <button
                  onClick={() => {
                    setCsvSummary(null);
                    setShowCsvModal(true);
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  <span>Import CSV File</span>
                </button>
                <button
                  onClick={() => {
                    setFormError('');
                    setShowAddModal(true);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Reading Manually</span>
                </button>
              </>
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

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by meter ID or meter name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          {['All', 'Electricity', 'Water'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`rounded-xl px-3.5 py-1.5 font-semibold transition-all cursor-pointer ${
                selectedType === type
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Readings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Meter ID & Name</th>
                <th className="px-6 py-3.5 font-semibold">Type</th>
                <th className="px-6 py-3.5 font-semibold">Registered Value</th>
                <th className="px-6 py-3.5 font-semibold">Prev Reading</th>
                <th className="px-6 py-3.5 font-semibold">Calculated Consumption</th>
                <th className="px-6 py-3.5 font-semibold">Date & Time</th>
                <th className="px-6 py-3.5 font-semibold">Status / Spike</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">Loading readings...</td>
                </tr>
              ) : filteredReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">No readings found in database.</td>
                </tr>
              ) : (
                filteredReadings.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-slate-900 block">{r.meterId}</span>
                      <span className="text-[11px] text-slate-400">{r.meter?.name || 'Smart Meter'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        {r.meterType === 'Electricity' ? (
                          <Zap className="h-3.5 w-3.5 text-amber-500" />
                        ) : (
                          <Droplets className="h-3.5 w-3.5 text-sky-500" />
                        )}
                        {r.meterType}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-900">
                      {r.readingValue?.toLocaleString()} {r.unitOfMeasurement}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {r.previousReading?.toLocaleString() || 0} {r.unitOfMeasurement}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-black text-emerald-700 text-sm">
                        +{r.calculatedConsumption} {r.unitOfMeasurement}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-500">
                      {new Date(r.dateTime).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {r.isSpike ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 border border-rose-200">
                          <AlertTriangle className="h-3 w-3" />
                          <span>Spike Detected</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <span>Normal</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Reading Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Add Meter Reading Manually</h3>
            <p className="text-xs text-slate-500 mt-1">Validation automatically prevents decreasing or negative values.</p>

            {formError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700 border border-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateReading} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Select Meter</label>
                <select
                  required
                  value={formData.meterId}
                  onChange={(e) => setFormData({ ...formData, meterId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-mono"
                >
                  {meters.map((m) => (
                    <option key={m._id} value={m.meterId}>
                      {m.meterId} - {m.name} ({m.meterType}) [Last: {m.lastReading?.value || 0} {m.unitOfMeasurement}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700">
                  New Cumulative Reading Value (must be &ge; previous reading)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.readingValue}
                  onChange={(e) => setFormData({ ...formData, readingValue: e.target.value })}
                  placeholder="e.g. 84800"
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Reading Timestamp</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.dateTime}
                  onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Record & Calculate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Bulk Import Meter Readings via CSV</h3>
            <p className="text-xs text-slate-500 mt-1">Upload a CSV file with columns: <code>meterId, readingValue, dateTime</code></p>

            <div className="mt-4 rounded-xl border-2 border-dashed border-slate-200 p-6 text-center">
              <FileSpreadsheet className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
              <p className="text-xs font-semibold text-slate-700">Choose your CSV file</p>
              <input
                type="file"
                accept=".csv"
                onChange={handleCsvFileUpload}
                className="mt-2 text-xs text-slate-500"
              />
            </div>

            {csvSummary && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <h4 className="font-bold text-slate-800">Import Summary:</h4>
                <p className="mt-1 text-emerald-700 font-semibold">
                  ✅ Successfully imported: {csvSummary.successCount} rows
                </p>
                {csvSummary.failedCount > 0 && (
                  <div className="mt-2 text-rose-700">
                    <p className="font-semibold">⚠️ Failed rows ({csvSummary.failedCount}):</p>
                    <ul className="mt-1 list-disc list-inside space-y-0.5 text-[11px]">
                      {csvSummary.errors.map((err, i) => (
                        <li key={i}>Row {err.row} ({err.meterId}): {err.reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
