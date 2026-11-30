import React, { useState } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import { Settings, User, Bell, Shield, Key, Check } from 'lucide-react';

export default function ProfileAndSettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Profile"
        description="Manage your officer profile, institutional threshold alerts, notification channels and security credentials."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="space-y-6">
          <Card className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white text-2xl font-black shadow-md shadow-emerald-500/20">
              AD
            </div>
            <h3 className="mt-4 font-bold text-slate-900 text-lg">Ananya Deshmukh</h3>
            <p className="text-xs text-slate-400">Chief Sustainability Director</p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              Super Admin Access
            </span>

            <div className="mt-6 border-t border-slate-100 pt-4 text-left text-xs space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="font-medium text-slate-800">ananya.sustainability@sparkwatch.io</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Campus:</span>
                <span className="font-medium text-slate-800">Main Campus North</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Member Since:</span>
                <span className="font-medium text-slate-800">August 2025</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Settings Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave}>
            <Card title="Alert Thresholds & Platform Preferences">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700">Display Name</label>
                  <input
                    type="text"
                    defaultValue="Ananya Deshmukh"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700">Power Surge Spike Threshold (%)</label>
                    <input
                      type="number"
                      defaultValue={35}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700">Continuous Water Leak Flow (L/min)</label>
                    <input
                      type="number"
                      defaultValue={10}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h4 className="font-bold text-slate-800">Notification Channels</h4>
                  <label className="flex items-center gap-2.5 text-slate-700">
                    <input type="checkbox" defaultChecked className="rounded text-emerald-600" />
                    <span>Send urgent WhatsApp/SMS alerts for critical hostel water overflows</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-slate-700">
                    <input type="checkbox" defaultChecked className="rounded text-emerald-600" />
                    <span>Email weekly campus sustainability digest to estate committee</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  {saved ? (
                    <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
                      <Check className="h-4 w-4" /> Preferences updated successfully!
                    </span>
                  ) : <span />}

                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors"
                  >
                    Save Changes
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
