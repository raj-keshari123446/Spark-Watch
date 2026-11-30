import React from 'react';
import { PageHeader, Card } from '../components/ui/Cards';
import { mockLeaderboard } from '../data/mockData';
import { Trophy, Medal, Award, Flame, Star, Sparkles } from 'lucide-react';

export default function EcoLeaderboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Eco Campus Leaderboard"
        description="Gamified sustainability ranking between hostels and academic blocks based on monthly per-capita conservation."
      />

      {/* Top 3 podium highlight */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {mockLeaderboard.slice(0, 3).map((item, idx) => {
          const medals = ['🥇 1st Place', '🥈 2nd Place', '🥉 3rd Place'];
          const borders = ['border-amber-300 bg-amber-50/30', 'border-slate-200 bg-slate-50/40', 'border-amber-600/30 bg-orange-50/20'];

          return (
            <div key={item.name} className={`rounded-2xl border p-6 text-center ${borders[idx]} shadow-xs`}>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {medals[idx]}
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">{item.name}</h3>
              <div className="my-3 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{item.reduction} Reduction</span>
              </div>
              <p className="text-xs text-slate-500">Sustainability Score: <strong className="text-slate-900 text-sm">{item.score}/100</strong></p>
              <div className="mt-4 pt-3 border-t border-slate-200/60 text-xs font-semibold text-slate-700">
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
                <th className="px-6 py-3.5 font-semibold">Eco Score</th>
                <th className="px-6 py-3.5 font-semibold">Energy & Water Saved</th>
                <th className="px-6 py-3.5 font-semibold">Achievement Badge</th>
                <th className="px-6 py-3.5 font-semibold">Conservation Streak</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {mockLeaderboard.map((item) => (
                <tr key={item.name} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 font-black text-slate-900 text-sm">#{item.rank}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">{item.name}</td>
                  <td className="px-6 py-4">
                    <span className="font-extrabold text-emerald-600 text-sm">{item.score}</span>
                    <span className="text-slate-400"> / 100</span>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-800">{item.reduction}</td>
                  <td className="px-6 py-4 font-medium text-slate-700">{item.badge}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                      <Flame className="h-3.5 w-3.5" />
                      {item.streak}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
