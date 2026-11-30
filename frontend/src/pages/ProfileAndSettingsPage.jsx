import React, { useState, useEffect } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Settings, User, Bell, Shield, Key, Check, Building2, Mail, Phone, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ProfileAndSettingsPage() {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);
  const [notificationType, setNotificationType] = useState('success');

  // Form states
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');

  // Preferences
  const [notifyWhatsApp, setNotifyWhatsApp] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(true);
  const [surgeThreshold, setSurgeThreshold] = useState(35);
  const [leakThreshold, setLeakThreshold] = useState(10);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/auth/me');
      if (res.data?.success) {
        const u = res.data.data;
        setProfile(u);
        setDisplayName(u.name || '');
        setPhone(u.phone || '');
        setDepartment(u.department || '');
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const showToast = (msg, type = 'success') => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (profile?._id) {
        await api.put(`/users/${profile._id}`, {
          department,
        });
      }
      showToast('Profile & Alert Preferences updated successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  const initials = profile?.name
    ? profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Profile"
        description="Manage your institutional profile, assigned facilities, notification preferences and security credentials."
      />

      {notification && (
        <div className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-bold ${
          notificationType === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}>
          {notificationType === 'error'
            ? <AlertCircle className="h-4 w-4 text-rose-600" />
            : <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          }
          <span>{notification}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="space-y-6">
          <Card className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white text-2xl font-black shadow-md shadow-emerald-500/20">
              {initials}
            </div>
            <h3 className="mt-4 font-bold text-slate-900 text-lg">
              {profile?.name || authUser?.name || 'Authorized Officer'}
            </h3>
            <p className="text-xs text-slate-400">{profile?.department || 'Operations'}</p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
              {profile?.role || authUser?.role || 'Resident'}
            </span>

            <div className="mt-6 border-t border-slate-100 pt-4 text-left text-xs space-y-2.5 text-slate-600">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Institutional Email:</span>
                <span className="font-semibold text-slate-800 truncate max-w-44">
                  {profile?.email || authUser?.email || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Assigned Facility:</span>
                <span className="font-semibold text-slate-800">
                  {profile?.assignedBuilding?.name || 'All Campus Zones'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Account Status:</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                  {profile?.status || 'Active'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">System Role:</span>
                <span className="font-mono text-slate-700">
                  {profile?.role || 'Resident'}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Settings Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile}>
            <Card title="Alert Thresholds & Platform Preferences">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    disabled
                    value={displayName}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-600 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Name is managed by System Administrator.</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700">Department / Cell</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Estate Dept"
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">Contact Phone</label>
                    <input
                      type="text"
                      disabled
                      value={phone || '+91 98765xxxxx'}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-600 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="font-semibold text-slate-700">Power Surge Spike Threshold (%)</label>
                    <input
                      type="number"
                      value={surgeThreshold}
                      onChange={(e) => setSurgeThreshold(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">Continuous Water Leak Flow (L/min)</label>
                    <input
                      type="number"
                      value={leakThreshold}
                      onChange={(e) => setLeakThreshold(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h4 className="font-bold text-slate-800">Incident Notification Channels</h4>
                  <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyWhatsApp}
                      onChange={(e) => setNotifyWhatsApp(e.target.checked)}
                      className="rounded text-emerald-600 accent-emerald-600"
                    />
                    <span>Send urgent WhatsApp/SMS alerts for critical hostel water overflows & electrical surges</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyDigest}
                      onChange={(e) => setNotifyDigest(e.target.checked)}
                      className="rounded text-emerald-600 accent-emerald-600"
                    />
                    <span>Email weekly campus sustainability digest to estate and energy monitoring committee</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Preferences'}
                  </button>
                </div>
              </div>
            </Card>
          </form>
        </div>
      </div>
    </div>
  );
}
