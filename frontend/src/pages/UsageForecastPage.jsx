import React from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import { Line } from 'react-chartjs-2';
import '../utils/chartSetup';
import { defaultLineOptions } from '../utils/chartSetup';
import { TrendingUp, Sparkles, AlertCircle, Sun, CloudRain } from 'lucide-react';

export default function UsageForecastPage() {
  const forecastChartData = {
    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5 (Today)', 'Day 6 (Est)', 'Day 7 (Est)', 'Day 8 (Est)'],
    datasets: [
      {
        label: 'Historical Actual (kWh)',
        data: [4200, 4800, 4500, 5100, 4900, null, null, null],
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.2)',
        tension: 0.3,
      },
      {
        label: 'Predictive Forecast (kWh)',
        data: [null, null, null, null, 4900, 4750, 3200, 3100],
        borderColor: '#8b5cf6',
        borderDash: [5, 5],
        tension: 0.3,
      }
    ]
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Predictive AI & Usage Forecast"
        description="Machine learning-based load and water projections factoring academic schedules, weather forecasts and weekend occupancy."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-400">Next 7-Day Energy Forecast</span>
          <p className="mt-1 text-2xl font-black text-slate-900">31,500 kWh</p>
          <span className="text-xs text-emerald-600 font-medium">Weekend drop expected (-35%)</span>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-400">Next 7-Day Water Demand</span>
          <p className="mt-1 text-2xl font-black text-slate-900">860 kL</p>
          <span className="text-xs text-slate-500">Normal occupancy modeled</span>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
          <span className="text-xs font-semibold text-slate-400">Weather Correlation Impact</span>
          <p className="mt-1 text-2xl font-black text-purple-600">+4.2% Cooling</p>
          <span className="text-xs text-slate-400">Temp expected to peak at 32°C</span>
        </div>
      </div>

      <Card title="8-Day Energy Projection Trend" subtitle="Seamless transition from verified telemetry to forecasted load">
        <div className="h-80 w-full">
          <Line data={forecastChartData} options={defaultLineOptions} />
        </div>
      </Card>
    </div>
  );
}
