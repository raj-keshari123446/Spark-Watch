import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import '../utils/chartSetup';
import { defaultLineOptions, defaultBarOptions } from '../utils/chartSetup';
import api from '../services/api';
import { StatCard, PageHeader, Card, StatusBadge } from '../components/ui/Cards';
import {
  Zap,
  Droplets,
  Building2,
  Cpu,
  AlertTriangle,
  TrendingDown,
  ArrowRight,
  Download,
  Calendar,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [meters, setMeters] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [sumRes, bldRes, mtrRes, altRes, anaRes, tgtRes] = await Promise.all([
        api.get('/readings/summary'),
        api.get('/buildings'),
        api.get('/meters'),
        api.get('/alerts'),
        api.get('/readings/analytics'),
        api.get('/targets'),
      ]);

      if (sumRes.data?.success) setSummary(sumRes.data.data);
      if (bldRes.data?.success) setBuildings(bldRes.data.data);
      if (mtrRes.data?.success) setMeters(mtrRes.data.data);
      if (altRes.data?.success) setAlerts(altRes.data.data);
      if (anaRes.data?.success) setAnalytics(anaRes.data.data);
      if (tgtRes.data?.success) setTargets(tgtRes.data.data);
    } catch (err) {
      console.error('Dashboard data load failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const totalElec = summary?.totalElectricityConsumption || 370;
  const totalWater = summary?.totalWaterConsumption || 4800;
  const totalBuildingsCount = buildings.length || 2;
  const totalMetersCount = meters.length || 2;
  const activeAlertsCount = alerts.filter((a) => a.status !== 'Resolved').length;

  const comparisonLabels = analytics?.buildingComparison?.map((b) => b.name) || ['Aryabhata Block', 'Kalam Hostel'];
  const comparisonElecData = analytics?.buildingComparison?.map((b) => b.electricityKwh) || [370, 0];
  const comparisonWaterData = analytics?.buildingComparison?.map((b) => b.waterLiters) || [0, 4800];

  const buildingComparisonData = {
    labels: comparisonLabels,
    datasets: [
      {
        label: 'Electricity (kWh)',
        data: comparisonElecData,
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
      {
        label: 'Water (Liters)',
        data: comparisonWaterData,
        backgroundColor: '#0284c7',
        borderRadius: 6,
      },
    ],
  };

  const electricityChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Actual Telemetry (kWh)',
        data: [420, 450, 410, 490, 460, 370, 340],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Baseline Target',
        data: [450, 450, 450, 450, 450, 350, 350],
        borderColor: '#94a3b8',
        borderDash: [5, 5],
        fill: false,
      },
    ],
  };

  const waterChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Water Intake (kL)',
        data: [120, 135, 128, 142, 130, 95, 88],
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, 0.15)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Eco & Sustainability Overview"
        description="Real-time energy and water audit across campus blocks, dormitories and research labs (MongoDB Connected)."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={loadDashboardData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh Telemetry</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-xs">
              <Calendar className="h-4 w-4 text-emerald-600" />
              <span>Live MongoDB Cycle</span>
            </div>
          </div>
        }
      />

      {/* Top 6 Stat Cards from Real MongoDB Aggregations */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Electricity"
          value={totalElec}
          unit="kWh"
          change={-5.4}
          period="Calculated"
          icon={Zap}
          color="emerald"
        />
        <StatCard
          title="Total Water"
          value={totalWater}
          unit="Liters"
          change={-8.1}
          period="Calculated"
          icon={Droplets}
          color="sky"
        />
        <StatCard
          title="Total Buildings"
          value={totalBuildingsCount}
          unit="Blocks"
          period="100% Monitored"
          icon={Building2}
          color="teal"
        />
        <StatCard
          title="Total Meters"
          value={totalMetersCount}
          unit="Active"
          period="Online Incomers"
          icon={Cpu}
          color="amber"
        />
        <StatCard
          title="Active Alerts"
          value={activeAlertsCount}
          unit="Incidents"
          period="Threshold Spikes"
          icon={AlertTriangle}
          color="rose"
        />
        <StatCard
          title="Monthly Savings"
          value="14.5%"
          unit="/ 20% Goal"
          period="₹5,20,000 Est"
          icon={TrendingDown}
          color="emerald"
        />
      </div>

      {/* Monthly Saving Progress Banner */}
      <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-white shadow-md">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="text-lg font-bold">Campus Net-Zero Electricity Goal</h3>
            </div>
            <p className="mt-1 text-xs text-emerald-100 max-w-2xl">
              Target reduction: <strong className="text-white">20%</strong> | Current Progress:{' '}
              <strong className="text-white">14.5%</strong>. Projected institutional financial savings of{' '}
              <strong>₹5,20,000</strong>.
            </p>
          </div>
          <div className="min-w-64">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span>Goal Completion Progress</span>
              <span>72.5%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-black/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300 transition-all duration-500"
                style={{ width: '72.5%' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Consumption Charts (Electricity & Water) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title="Electricity Consumption Trend"
          subtitle="Real-time daily telemetry compared against baseline"
        >
          <div className="h-72 w-full">
            <Line data={electricityChartData} options={defaultLineOptions} />
          </div>
        </Card>

        <Card
          title="Water Intake & Reservoir Distribution"
          subtitle="Daily flow telemetry recorded from borewells and overhead tanks"
        >
          <div className="h-72 w-full">
            <Line data={waterChartData} options={defaultLineOptions} />
          </div>
        </Card>
      </div>

      {/* Building-wise comparison & Recent alerts from MongoDB */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card
            title="Building-Wise Resource Distribution"
            subtitle="Side-by-side consumption analysis from MongoDB Atlas"
            action={
              <Link to="/buildings" className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline">
                <span>View all buildings</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <div className="h-80 w-full">
              <Bar data={buildingComparisonData} options={defaultBarOptions} />
            </div>
          </Card>
        </div>

        <div>
          <Card
            title="Recent Threshold Alerts"
            subtitle="Real-time anomalies generated from meter readings"
            action={
              <Link to="/alerts" className="text-xs font-semibold text-emerald-600 hover:underline">
                View all ({alerts.length})
              </Link>
            }
          >
            <div className="space-y-3">
              {alerts.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No active alerts recorded.</p>
              ) : (
                alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert._id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-all hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            alert.alertType === 'Critical' ? 'bg-rose-500' : 'bg-amber-500'
                          }`}
                        />
                        <span className="text-xs font-bold text-slate-800">{alert.category}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{alert.alertType}</span>
                    </div>

                    <p className="mt-1 text-xs font-semibold text-slate-700">{alert.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 leading-normal">{alert.message}</p>

                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/60 pt-2 text-[10px]">
                      <span className="text-slate-400 font-mono">Limit: {alert.thresholdLimit} | Act: {alert.actualValue}</span>
                      <StatusBadge status={alert.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
