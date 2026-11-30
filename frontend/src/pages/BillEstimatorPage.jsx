import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Calculator, IndianRupee, Zap, Droplets, Info, Sparkles, Building2, TrendingDown, Save } from 'lucide-react';

export default function BillEstimatorPage() {
  const { isAdmin } = useAuth();
  const [elecUnits, setElecUnits] = useState(142500);
  const [waterUnits, setWaterUnits] = useState(890); // in kL
  const [whatIfPercent, setWhatIfPercent] = useState(15); // 15% reduction goal
  const [tariffConfig, setTariffConfig] = useState(null);
  const [buildingCosts, setBuildingCosts] = useState([]);
  const [serverDisclaimer, setServerDisclaimer] = useState('');

  // Editable tariff rates for Admin
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configForm, setConfigForm] = useState({
    waterRatePerKL: 35,
    waterSewerageChargePercent: 15,
    electricityFixedCharge: 25000,
    electricityTaxPercentage: 9.0,
  });

  // Fetch initial tariff config and building attribution once
  const fetchInitialData = async () => {
    try {
      const [tariffRes, estimateRes] = await Promise.all([
        api.get('/tariffs/config'),
        api.post('/tariffs/estimate', {
          electricityUnits: elecUnits,
          waterKiloLiters: waterUnits,
          whatIfReductionPercent: whatIfPercent,
        }),
      ]);

      if (tariffRes.data?.success) {
        setTariffConfig(tariffRes.data.data);
        setConfigForm({
          waterRatePerKL: tariffRes.data.data.waterRatePerKL || 35,
          waterSewerageChargePercent: tariffRes.data.data.waterSewerageChargePercent || 15,
          electricityFixedCharge: tariffRes.data.data.electricityFixedCharge || 25000,
          electricityTaxPercentage: tariffRes.data.data.electricityTaxPercentage || 9.0,
        });
      }

      if (estimateRes.data?.success) {
        setBuildingCosts(estimateRes.data.data.buildingWiseCosts || []);
        setServerDisclaimer(estimateRes.data.data.disclaimer || '');
      }
    } catch (err) {
      console.error('Error fetching initial tariff data:', err);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // INSTANT CLIENT-SIDE REACTIVE CALCULATION (Zero Lag)
  const calculation = useMemo(() => {
    const slabs = tariffConfig?.electricitySlabs?.length > 0
      ? tariffConfig.electricitySlabs
      : [
          { slabName: 'Base Tier (0 - 10,000 kWh)', minUnits: 0, maxUnits: 10000, ratePerUnit: 6.5 },
          { slabName: 'Commercial Peak Tier (10,001 - 50,000 kWh)', minUnits: 10001, maxUnits: 50000, ratePerUnit: 8.5 },
          { slabName: 'High Demand Tier (50,001+ kWh)', minUnits: 50001, maxUnits: 9999999, ratePerUnit: 10.5 },
        ];

    const fixedCharge = configForm.electricityFixedCharge ?? 25000;
    const taxPercent = configForm.electricityTaxPercentage ?? 9.0;
    const waterRate = configForm.waterRatePerKL ?? 35.0;
    const seweragePercent = configForm.waterSewerageChargePercent ?? 15.0;

    // Helper for progressive slabs
    const computeSlabs = (units) => {
      let remaining = units;
      let cost = 0;
      const breakdown = [];

      for (const slab of slabs) {
        if (remaining <= 0) break;
        const span = (slab.maxUnits - slab.minUnits + 1) || 10000;
        const unitsInSlab = Math.min(remaining, span);
        const slabCost = unitsInSlab * (slab.ratePerUnit || 7.5);
        cost += slabCost;
        remaining -= unitsInSlab;

        breakdown.push({
          slabName: slab.slabName,
          units: unitsInSlab,
          rate: slab.ratePerUnit,
          cost: +slabCost.toFixed(2),
        });
      }

      if (remaining > 0 && slabs.length > 0) {
        const lastRate = slabs[slabs.length - 1].ratePerUnit || 10.5;
        const extraCost = remaining * lastRate;
        cost += extraCost;
        breakdown.push({
          slabName: 'Excess Over Cap',
          units: remaining,
          rate: lastRate,
          cost: +extraCost.toFixed(2),
        });
      }

      return { totalCost: cost, breakdown };
    };

    // 1. Electricity Total
    const slabResult = computeSlabs(elecUnits);
    const elecBase = slabResult.totalCost;
    const elecTax = (elecBase + fixedCharge) * (taxPercent / 100);
    const elecTotal = Math.round(elecBase + fixedCharge + elecTax);

    // 2. Water Total
    const waterBase = waterUnits * waterRate;
    const sewerage = waterBase * (seweragePercent / 100);
    const waterTotal = Math.round(waterBase + sewerage);

    // 3. Grand Total
    const grandTotal = Math.round(elecTotal + waterTotal);

    // 4. What-If Savings
    const factor = (100 - whatIfPercent) / 100;
    const reducedElecUnits = Math.round(elecUnits * factor);
    const reducedWaterUnits = Math.round(waterUnits * factor);

    const redSlabResult = computeSlabs(reducedElecUnits);
    const redElecTax = (redSlabResult.totalCost + fixedCharge) * (taxPercent / 100);
    const redElecTotal = redSlabResult.totalCost + fixedCharge + redElecTax;
    const redWaterTotal = reducedWaterUnits * waterRate * (1 + seweragePercent / 100);
    const reducedGrandTotal = Math.round(redElecTotal + redWaterTotal);
    const moneySaved = Math.max(0, grandTotal - reducedGrandTotal);

    return {
      electricityBill: {
        baseCost: Math.round(elecBase),
        fixedDemandCharge: fixedCharge,
        taxes: Math.round(elecTax),
        total: elecTotal,
        slabBreakdown: slabResult.breakdown,
      },
      waterBill: {
        ratePerKL: waterRate,
        baseCost: Math.round(waterBase),
        sewerageCharge: Math.round(sewerage),
        total: waterTotal,
      },
      grandTotal,
      whatIfSavings: {
        reductionPercent: whatIfPercent,
        newEstimatedTotal: reducedGrandTotal,
        estimatedMoneySavedINR: moneySaved,
        annualizedSavingsINR: Math.round(moneySaved * 12),
      },
    };
  }, [elecUnits, waterUnits, whatIfPercent, tariffConfig, configForm]);

  // Save Admin Tariff Settings
  const handleSaveTariffConfig = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/tariffs/config', configForm);
      if (res.data?.success) {
        setTariffConfig(res.data.data);
        setShowConfigModal(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update tariff config');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tariff & Utility Bill Estimator"
        description="Instant progressive tariff slabs, unit-wise demand charges, municipal water rates and what-if savings simulation."
        actions={
          isAdmin && (
            <button
              onClick={() => setShowConfigModal(true)}
              className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Configure Tariff Rates</span>
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Input Parameters Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card title="Bill Parameters & Dynamic Consumption Inputs">
            <div className="space-y-5">
              {/* Electricity Slider */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-amber-500" />
                    <span>Monthly Electricity Consumption (kWh)</span>
                  </span>
                  <span className="text-emerald-700 font-extrabold text-sm font-mono bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {elecUnits.toLocaleString()} kWh
                  </span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="350000"
                  step="2500"
                  value={elecUnits}
                  onChange={(e) => setElecUnits(Number(e.target.value))}
                  className="mt-2.5 w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                  <span>10,000 kWh</span>
                  <span>175,000 kWh</span>
                  <span>350,000 kWh</span>
                </div>
              </div>

              {/* Water Slider */}
              <div className="pt-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Droplets className="h-4 w-4 text-sky-500" />
                    <span>Monthly Water Intake (kiloLiters - kL)</span>
                  </span>
                  <span className="text-sky-700 font-extrabold text-sm font-mono bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
                    {waterUnits.toLocaleString()} kL
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="3000"
                  step="25"
                  value={waterUnits}
                  onChange={(e) => setWaterUnits(Number(e.target.value))}
                  className="mt-2.5 w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                  <span>50 kL</span>
                  <span>1,500 kL</span>
                  <span>3,000 kL</span>
                </div>
              </div>

              {/* What-If Slider */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5 text-purple-700 font-bold">
                    <TrendingDown className="h-4 w-4" />
                    <span>What-If Consumption Reduction Target (%)</span>
                  </span>
                  <span className="text-purple-700 font-black text-sm font-mono bg-purple-50 px-2.5 py-0.5 rounded-md border border-purple-200">
                    {whatIfPercent}% Reduction
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  value={whatIfPercent}
                  onChange={(e) => setWhatIfPercent(Number(e.target.value))}
                  className="mt-2.5 w-full accent-purple-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                  <span>0% (No reduction)</span>
                  <span>20%</span>
                  <span>40% (Aggressive Eco Goal)</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Slab Breakdown Card */}
          {calculation?.electricityBill?.slabBreakdown && (
            <Card title="Progressive Electricity Tariff Slabs (Live Recalculated)">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3">Tariff Slab Tier</th>
                      <th className="py-2.5 px-3">Units In Tier</th>
                      <th className="py-2.5 px-3">Rate (₹ / kWh)</th>
                      <th className="py-2.5 px-3 text-right">Computed Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {calculation.electricityBill.slabBreakdown.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3 font-semibold">{s.slabName}</td>
                        <td className="py-2.5 px-3 font-mono">{s.units.toLocaleString()} kWh</td>
                        <td className="py-2.5 px-3 font-mono">₹{s.rate}</td>
                        <td className="py-2.5 px-3 text-right font-bold font-mono">₹{s.cost.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Building-wise Cost Breakdown */}
          {buildingCosts.length > 0 && (
            <Card title="Building-Wise Resource & Cost Allocation (MongoDB Atlas)">
              <div className="space-y-3">
                {buildingCosts.map((b) => (
                  <div key={b.buildingId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 text-emerald-600">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 text-xs block">{b.name}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{b.code} • {b.electricityUnits.toLocaleString()} kWh • {b.waterKiloLiters} kL</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 block font-mono">₹{b.totalCostINR.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400">Elec: ₹{b.electricityCostINR.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Bill Summary Column */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sticky top-6">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <Calculator className="h-4 w-4" />
              <span>Projected Monthly Invoice</span>
            </div>

            <div className="mt-4 border-b border-slate-100 pb-4">
              <span className="text-xs text-slate-500 font-medium">Gross Estimated Outlay</span>
              <p className="mt-1 text-3xl sm:text-4xl font-black text-slate-900 font-mono tracking-tight transition-all">
                ₹{calculation.grandTotal.toLocaleString()}
              </p>
              <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-block">
                ● Live updated with sliders
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-slate-700">
                <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-amber-500" /> Electricity Total</span>
                <span className="font-mono font-bold text-slate-900">₹{calculation.electricityBill.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="flex items-center gap-1.5"><Droplets className="h-3.5 w-3.5 text-sky-500" /> Water Total</span>
                <span className="font-mono font-bold text-slate-900">₹{calculation.waterBill.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span>Fixed Grid Demand Charge</span>
                <span className="font-mono">₹{calculation.electricityBill.fixedDemandCharge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span>Electricity Duty / Tax ({configForm.electricityTaxPercentage}%)</span>
                <span className="font-mono">₹{calculation.electricityBill.taxes.toLocaleString()}</span>
              </div>
            </div>

            {/* What-If Savings Card */}
            <div className="mt-6 rounded-2xl bg-gradient-to-br from-purple-50 via-emerald-50/50 to-emerald-50 p-4 border border-purple-200/80 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
                <Sparkles className="h-4 w-4 text-purple-600" />
                <span>What-If Savings Calculator</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                By reducing consumption by <strong className="text-purple-800">{whatIfPercent}%</strong>, campus saves:
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-emerald-700 font-mono">
                  ₹{calculation.whatIfSavings.estimatedMoneySavedINR.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-emerald-800">/ month</span>
              </div>
              <div className="mt-2 pt-2 border-t border-purple-200/50 text-[11px] font-semibold text-slate-600 flex justify-between">
                <span>Annualized Run-Rate:</span>
                <strong className="text-slate-900 font-mono">₹{calculation.whatIfSavings.annualizedSavingsINR.toLocaleString()} / yr</strong>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-500">
              <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
              <span>{serverDisclaimer || 'Estimated calculations based on configured municipal and discom tariff models. Actual utility invoices may vary.'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Tariff Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Configure Utility Tariff Rates</h3>
            <p className="text-xs text-slate-500 mt-1">Admin settings for institutional electricity and water billing.</p>

            <form onSubmit={handleSaveTariffConfig} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Water Rate (₹ per 1,000 Liters / kL)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={configForm.waterRatePerKL}
                  onChange={(e) => setConfigForm({ ...configForm, waterRatePerKL: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Water Sewerage Surcharge (%)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={configForm.waterSewerageChargePercent}
                  onChange={(e) => setConfigForm({ ...configForm, waterSewerageChargePercent: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Fixed Grid Demand Charge (₹ / Month)</label>
                <input
                  type="number"
                  step="500"
                  required
                  value={configForm.electricityFixedCharge}
                  onChange={(e) => setConfigForm({ ...configForm, electricityFixedCharge: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700">Electricity Tax / Duty (%)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={configForm.electricityTaxPercentage}
                  onChange={(e) => setConfigForm({ ...configForm, electricityTaxPercentage: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Save Tariff Rates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
