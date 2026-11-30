import React from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import { Leaf, CloudRain, Trees, Wind, ArrowDownRight, Compass } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import '../utils/chartSetup';
import { defaultBarOptions } from '../utils/chartSetup';

export default function CarbonFootprintPage() {
  const emissionBySourceData = {
    labels: ['Grid Electricity (Scope 2)', 'Diesel Generators (Scope 1)', 'Water Pumping & HVAC', 'Mess LPG Supply'],
    datasets: [
      {
        label: 'Emissions (tCO2e)',
        data: [116.8, 18.4, 24.2, 12.1],
        backgroundColor: ['#10b981', '#f59e0b', '#0284c7', '#8b5cf6'],
        borderRadius: 6,
      }
    ]
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="GHG & Carbon Footprint Accounting"
        description="Scope 1 (on-campus fuel) and Scope 2 (grid electricity) equivalent CO2 metrics compliant with GHG protocol."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Net Emissions</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <Leaf className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900">171.5</p>
          <span className="text-xs text-slate-500">tCO2e / Month</span>
          <div className="mt-3 flex items-center gap-1 text-xs font-bold text-emerald-600">
            <ArrowDownRight className="h-4 w-4" />
            <span>14.2% lower than Q3 baseline</span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Tree Planting Offset Equiv.</span>
            <div className="rounded-xl bg-teal-50 p-2 text-teal-600">
              <Trees className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900">7,790</p>
          <span className="text-xs text-slate-500">Mature trees per annum equivalent</span>
          <div className="mt-3 text-xs text-teal-600 font-semibold">Campus rooftop solar contributes 45%</div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Emission Factor Applied</span>
            <div className="rounded-xl bg-sky-50 p-2 text-sky-600">
              <Compass className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900">0.82</p>
          <span className="text-xs text-slate-500">kg CO2e / kWh (CEA National Grid)</span>
          <div className="mt-3 text-xs text-slate-400">Updated automatically via CEA gazette</div>
        </div>
      </div>

      <Card title="Carbon Footprint by Source (Scope 1 & 2)" subtitle="Monthly break-up across campus operations">
        <div className="h-80 w-full">
          <Bar data={emissionBySourceData} options={defaultBarOptions} />
        </div>
      </Card>
    </div>
  );
}
