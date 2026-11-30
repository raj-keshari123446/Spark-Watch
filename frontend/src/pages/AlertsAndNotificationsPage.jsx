import React, { useState, useEffect } from 'react';
import { PageHeader, StatusBadge } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Bell, AlertTriangle, CheckCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function AlertsAndNotificationsPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [filterType, setFilterType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/alerts');
      if (res.data?.success) {
        setAlerts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleUpdateStatus = async (alertId, newStatus) => {
    try {
      await api.put(`/alerts/${alertId}`, { status: newStatus });
      showToast(`Alert marked as ${newStatus}!`);
      fetchAlerts();
    } catch (err) {
      alert('Failed to update alert status');
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    if (filterType === 'All') return true;
    return a.alertType?.toLowerCase() === filterType.toLowerCase() || a.category?.toLowerCase() === filterType.toLowerCase();
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts & Threshold Breaches"
        description="Automated alerts generated when meter consumption breaches configured limits (MongoDB Connected)."
        actions={
          <button
            onClick={fetchAlerts}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Incidents</span>
          </button>
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-100 bg-white p-3 shadow-xs">
        {['All', 'Critical', 'Warning', 'Water', 'Electricity'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterType(tab)}
            className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              filterType === tab ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
          No threshold breaches matching active filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <div
              key={alert._id}
              className={`rounded-2xl border bg-white p-5 shadow-xs transition-all ${
                alert.alertType === 'Critical'
                  ? 'border-rose-200 bg-rose-50/20'
                  : alert.alertType === 'Warning'
                  ? 'border-amber-200 bg-amber-50/20'
                  : 'border-slate-100'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      alert.alertType === 'Critical'
                        ? 'bg-rose-100 text-rose-600'
                        : alert.alertType === 'Warning'
                        ? 'bg-amber-100 text-amber-600'
                        : 'bg-emerald-100 text-emerald-600'
                    }`}
                  >
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-slate-500">{alert.meter?.meterId || 'METER'}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {alert.category}
                      </span>
                      <span className="text-xs text-slate-400">• {new Date(alert.createdAt).toLocaleString()}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-slate-900">{alert.title}</h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{alert.message}</p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                      <span>Threshold Limit: <strong className="text-slate-700">{alert.thresholdLimit}</strong></span>
                      <span>Recorded Value: <strong className="text-rose-600 font-bold">{alert.actualValue}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:self-center">
                  <StatusBadge status={alert.status} />
                  {(isAdmin || isFacilityManager) && alert.status !== 'Resolved' && (
                    <button
                      onClick={() => handleUpdateStatus(alert._id, 'Resolved')}
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer shadow-xs"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Mark as Resolved</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
