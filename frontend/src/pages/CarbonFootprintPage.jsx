import React, { useState, useEffect } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import api from '../services/api';
import { Leaf, Trees, ArrowDownRight, Compass, Info, Building2, Sliders } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import '../utils/chartSetup';
import { defaultBarOptions } from '../utils/chartSetup';

export default function CarbonFootprintPage() {
  const [loading, setLoading] = useState(true);
  const [carbonData, setCarbonData] = useState(null);

  const fetchCarbonData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/carbon/footprint');
      if (res.data?.success) {
        setCarbonData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching carbon data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarbonData();
  }, []);

  const emissionBySourceData = {
    labels: carbonData?.breakdown?.map((b) => b.source) || ['Grid Electricity', 'Diesel Generators', 'Water Pumping'],
    datasets: [
      {
        label: 'Emissions (tCO2e)',
        data: carbonData?.breakdown?.map((b) => b.emissionsTCO2e) || [116.8, 18.4, 24.2],
        backgroundColor: carbonData?.breakdown?.map((b) => b.color) || ['#10b981', '#f59e0b', '#0284c7'],
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="GHG & Carbon Footprint Accounting"
        description="Scope 1 (diesel fuel) & Scope 2 (grid electricity) equivalent CO2 metrics compliant with CEA India grid emission standards."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Metric 1 */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Net Emissions</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <Leaf className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900 font-mono">
            {carbonData?.totalEmissionsTCO2e || '171.5'}
          </p>
          <span className="text-xs text-slate-500 font-medium">tCO2e / Month</span>
          <div className="mt-3 flex items-center gap-1 text-xs font-bold text-emerald-600">
            <ArrowDownRight className="h-4 w-4" />
            <span>Real-time estimate from MongoDB</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Tree Planting Offset Equiv.</span>
            <div className="rounded-xl bg-teal-50 p-2 text-teal-600">
              <Trees className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900 font-mono">
            {carbonData?.treesNeededToOffset?.toLocaleString() || '7,795'}
          </p>
          <span className="text-xs text-slate-500 font-medium">Mature trees to sequester</span>
          <div className="mt-3 text-xs text-slate-400">
            Based on ~22 kg CO2 / tree / year absorption
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Campus Sustainability Score</span>
            <div className="rounded-xl bg-sky-50 p-2 text-sky-600">
              <Compass className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900 font-mono">
            {carbonData?.sustainabilityScore || 84}<span className="text-lg text-slate-400 font-normal"> / 100</span>
          </p>
          <span className="text-xs text-slate-500 font-medium">Eco Efficiency Index</span>
          <div className="mt-3 flex items-center gap-2">
            <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                style={{ width: `${carbonData?.sustainabilityScore || 84}%` }}
              />
            </div>
            <span className="text-xs font-bold text-emerald-700">Tier A</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Emissions Breakdown by Resource Source (tCO2e)">
          <div className="h-72">
            <Bar data={emissionBySourceData} options={defaultBarOptions} />
          </div>
        </Card>

        {/* Building-wise Attribution */}
        <Card title="Building-Wise Carbon Attribution">
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {carbonData?.buildingAttribution?.map((b, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                    {b.rating || 'A'}
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 text-xs block">{b.building}</span>
                    <span className="text-[11px] text-slate-400 font-mono">{b.code} • {b.kwh.toLocaleString()} kWh</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-900 block font-mono">{b.emissionsTCO2e} tCO2e</span>
                  <span className="text-[10px] text-emerald-600 font-semibold">{b.offsetTreesRequired} trees req.</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Configured Emission Factors & Disclaimer */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Sliders className="h-4 w-4 text-emerald-600" />
          <span>Configurable Grid & Fuel Emission Factors (CEA Standards)</span>
        </div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <span className="text-slate-400 block text-[11px]">Grid Electricity (Scope 2)</span>
            <strong className="text-slate-800 font-mono text-sm">{carbonData?.emissionFactors?.gridEmissionFactorKgPerKwh || 0.82} kg CO2 / kWh</strong>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <span className="text-slate-400 block text-[11px]">Water Lifecycle Pumping</span>
            <strong className="text-slate-800 font-mono text-sm">{carbonData?.emissionFactors?.waterEmissionFactorKgPerKL || 0.35} kg CO2 / kL</strong>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <span className="text-slate-400 block text-[11px]">Backup Diesel Generator</span>
            <strong className="text-slate-800 font-mono text-sm">{carbonData?.emissionFactors?.dieselGeneratorKgPerLiter || 2.68} kg CO2 / Liter</strong>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
          <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
          <span>{carbonData?.disclaimer || 'All results are estimates based on standard GHG protocols.'}</span>
        </div>
      </div>
    </div>
  );
}
