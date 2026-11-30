import React, { useState, useEffect } from 'react';
import { PageHeader, Card, StatusBadge } from '../components/ui/Cards';
import { Radio, Zap, Droplets, Activity, Wifi, ShieldCheck } from 'lucide-react';

export default function LiveMonitoringPage() {
  const [liveKwh, setLiveKwh] = useState(482.4);
  const [liveFlow, setLiveFlow] = useState(148);
  const [pulse, setPulse] = useState(true);

  // Simulate real-time stream tick
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveKwh((prev) => +(prev + (Math.random() * 0.8 - 0.4)).toFixed(2));
      setLiveFlow((prev) => Math.max(80, Math.round(prev + (Math.random() * 4 - 2))));
      setPulse((p) => !p);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Real-Time Telemetry & Live Grid"
        description="Sub-second socket stream from IoT energy meters and digital flow sensors across campus."
        actions={
          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
            <span className={`h-2.5 w-2.5 rounded-full bg-emerald-500 ${pulse ? 'scale-125' : 'scale-100'} transition-transform`} />
            <span>Socket.io Connected • 100ms Ping</span>
          </div>
        }
      />

      {/* Live Big Metric Panels */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
                <Zap className="h-5 w-5" />
              </span>
              <span className="font-bold text-slate-800 text-sm">Instantaneous Active Load</span>
            </div>
            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-mono font-bold text-amber-800">
              LIVE
            </span>
          </div>
          <div className="mt-6 flex items-baseline gap-2">
            <span className="text-5xl font-black text-slate-900 font-mono tracking-tight">
              {liveKwh}
            </span>
            <span className="text-xl font-bold text-slate-500">kW</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Campus total grid demand across all 3 phases (R-Y-B balanced)
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-500/10 via-sky-500/5 to-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white shadow-xs">
                <Droplets className="h-5 w-5" />
              </span>
              <span className="font-bold text-slate-800 text-sm">Main Inflow Flow Rate</span>
            </div>
            <span className="rounded bg-sky-100 px-2 py-0.5 text-xs font-mono font-bold text-sky-800">
              LIVE
            </span>
          </div>
          <div className="mt-6 flex items-baseline gap-2">
            <span className="text-5xl font-black text-slate-900 font-mono tracking-tight">
              {liveFlow}
            </span>
            <span className="text-xl font-bold text-slate-500">Liters / min</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Combined borewell discharge into central underground sump
          </p>
        </div>
      </div>

      {/* Grid Substation Feeder Live Table */}
      <Card title="Substation Feeder Live Status (Updated Every 2 Seconds)">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { feeder: 'Feeder 1 - Academic Block', kw: '142.2 kW', pf: '0.97', volt: '414 V', state: 'Normal' },
            { feeder: 'Feeder 2 - Boys Hostels', kw: '188.6 kW', pf: '0.94', volt: '411 V', state: 'Normal' },
            { feeder: 'Feeder 3 - Girls Hostels', kw: '98.4 kW', pf: '0.96', volt: '415 V', state: 'Normal' },
            { feeder: 'Feeder 4 - Kitchen & Sump', kw: '53.2 kW', pf: '0.92', volt: '410 V', state: 'Normal' },
          ].map((item) => (
            <div key={item.feeder} className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-800">{item.feeder}</span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-lg font-black text-slate-900">{item.kw}</span>
                <span className="text-xs text-slate-400 font-mono">PF: {item.pf}</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-400">Phase Voltage: {item.volt}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
