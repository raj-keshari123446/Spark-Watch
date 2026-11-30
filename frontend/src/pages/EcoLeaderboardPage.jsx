import React, { useState, useEffect } from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import api from '../services/api';
import { Trophy, Medal, Award, Flame, Star, Sparkles, Building2, TrendingDown } from 'lucide-react';

export default function EcoLeaderboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/leaderboard/dynamic');
      if (res.data?.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const topThree = data?.leaderboard?.slice(0, 3) || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Eco Campus Leaderboard & Competitions"
        description="Gamified sustainability ranking between hostels, academic blocks and dining messes comparing month-on-month conservation."
        actions={
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-1.5 text-xs font-bold text-amber-900">
            <Trophy className="h-4 w-4 text-amber-600" />
            <span>{data?.competitionMonth || 'Current Month'} League</span>
          </div>
        }
      />

      {/* Top 3 podium highlight */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {topThree.map((item, idx) => {
          const borders = [
            'border-amber-300 bg-amber-50/40',
            'border-slate-300 bg-slate-50/60',
            'border-orange-300 bg-orange-50/30',
          ];

          return (
            <div key={item.id} className={`rounded-2xl border p-6 text-center ${borders[idx]} shadow-sm transition-all hover:scale-[1.01]`}>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 block">
                {item.podium}
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">{item.name}</h3>
              <span className="text-[11px] font-mono text-slate-400 block">{item.code} • {item.category}</span>

              <div className="my-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                <span>{item.reductionText} Consumption</span>
              </div>

              <p className="text-xs text-slate-500">
                Sustainability Score: <strong className="text-slate-900 text-sm font-mono">{item.score}/100</strong>
              </p>

              <div className="mt-4 pt-3 border-t border-slate-200/60 text-xs font-bold text-slate-700">
                {item.badge}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Leaderboard Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Rank</th>
                <th className="px-6 py-3.5 font-semibold">Facility / Hostel Block</th>
                <th className="px-6 py-3.5 font-semibold">Category</th>
                <th className="px-6 py-3.5 font-semibold">Eco Score</th>
                <th className="px-6 py-3.5 font-semibold">Saving Percentage</th>
                <th className="px-6 py-3.5 font-semibold">Achievement Badge</th>
                <th className="px-6 py-3.5 font-semibold text-right">Position</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-400">Loading rankings from MongoDB...</td>
                </tr>
              ) : data?.leaderboard?.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-400">No building data available.</td>
                </tr>
              ) : (
                data?.leaderboard?.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">
                      {item.rank <= 3 ? item.podium.split(' ')[0] : `#${item.rank}`}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{item.name}</span>
                          <span className="text-[11px] text-slate-400 font-mono">{item.code}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{item.category}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 font-mono">{item.score}</span>
                        <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${item.score}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                        <TrendingDown className="h-3 w-3" />
                        {item.reductionText}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{item.badge}</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-800">
                      {item.podium}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
