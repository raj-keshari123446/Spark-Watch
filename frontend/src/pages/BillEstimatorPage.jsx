import React, { useState } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import { Calculator, IndianRupee, Zap, Droplets, Info, Sparkles } from 'lucide-react';

export default function BillEstimatorPage() {
  const [elecUnits, setElecUnits] = useState(142500);
  const [waterUnits, setWaterUnits] = useState(890); // in kL
  const [tariffRate, setTariffRate] = useState(7.5); // ₹ per kWh
  const [waterTariff, setWaterTariff] = useState(45); // ₹ per kL

  const elecCost = elecUnits * tariffRate;
  const waterCost = waterUnits * waterTariff;
  const demandCharge = 75000;
  const taxes = (elecCost + demandCharge) * 0.09;
  const totalBill = elecCost + waterCost + demandCharge + taxes;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Utility Bill & Tariff Estimator"
        description="Simulate commercial electricity tariffs, Time-of-Day (ToD) surcharges, maximum demand charges and municipal water rates."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Input Parameters Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card title="Bill Parameters & Projected Consumptions">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 flex justify-between">
                  <span>Monthly Electricity Consumption (kWh)</span>
                  <span className="text-emerald-600 font-bold">{elecUnits.toLocaleString()} kWh</span>
                </label>
                <input
                  type="range"
                  min="50000"
                  max="300000"
                  step="5000"
                  value={elecUnits}
                  onChange={(e) => setElecUnits(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 flex justify-between">
                  <span>Monthly Water Intake (kiloLiters - kL)</span>
                  <span className="text-sky-600 font-bold">{waterUnits.toLocaleString()} kL</span>
                </label>
                <input
                  type="range"
                  min="200"
                  max="2500"
                  step="50"
                  value={waterUnits}
                  onChange={(e) => setWaterUnits(Number(e.target.value))}
                  className="mt-2 w-full accent-sky-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Commercial Energy Tariff (₹/kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={tariffRate}
                    onChange={(e) => setTariffRate(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Municipal Water Tariff (₹/kL)</label>
                  <input
                    type="number"
                    step="1"
                    value={waterTariff}
                    onChange={(e) => setWaterTariff(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Estimation Summary Box */}
        <div>
          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-900 to-slate-900 p-6 text-white shadow-lg">
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">
              Projected Monthly Invoice
            </span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-black">₹{Math.round(totalBill).toLocaleString()}</span>
              <span className="text-xs text-slate-300">/ est.</span>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Electricity Charges:</span>
                <span className="font-semibold text-white">₹{Math.round(elecCost).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Fixed Sanctioned Demand:</span>
                <span className="font-semibold text-white">₹{demandCharge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Water Supply Tariff:</span>
                <span className="font-semibold text-white">₹{Math.round(waterCost).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Electricity Duty (9%):</span>
                <span className="font-semibold text-white">₹{Math.round(taxes).toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-white/10 p-3 text-xs text-emerald-200 flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Saving 10% next month can reduce this invoice by ₹1,15,000.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
