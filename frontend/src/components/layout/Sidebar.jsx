import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  Layers,
  Zap,
  Droplets,
  Activity,
  BarChart3,
  Bell,
  Target,
  Trophy,
  Leaf,
  Calculator,
  Radio,
  TrendingUp,
  Users,
  Settings,
  X,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

const allNavItems = [
  { section: 'Core Overview', roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Admin'] },
  { name: 'Live Monitoring', path: '/live-monitoring', icon: Radio, roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Analytics & Reports', path: '/analytics', icon: BarChart3, roles: ['Admin', 'Facility Manager'] },

  { section: 'Infrastructure', roles: ['Admin', 'Facility Manager'] },
  { name: 'Buildings', path: '/buildings', icon: Building2, roles: ['Admin', 'Facility Manager'] },
  { name: 'Floors & Rooms', path: '/floors-rooms', icon: Layers, roles: ['Admin', 'Facility Manager'] },
  { name: 'Electricity Meters', path: '/electricity-meters', icon: Zap, roles: ['Admin', 'Facility Manager'] },
  { name: 'Water Meters', path: '/water-meters', icon: Droplets, roles: ['Admin', 'Facility Manager'] },
  { name: 'Readings Log', path: '/readings', icon: Activity, roles: ['Admin', 'Facility Manager'] },

  { section: 'Sustainability & Insights', roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Saving Targets', path: '/targets', icon: Target, roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Eco Leaderboard', path: '/leaderboard', icon: Trophy, roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Carbon Footprint', path: '/carbon-footprint', icon: Leaf, roles: ['Admin', 'Facility Manager'] },
  { name: 'Bill Estimator', path: '/bill-estimator', icon: Calculator, roles: ['Admin', 'Facility Manager'] },
  { name: 'Usage Forecast', path: '/forecast', icon: TrendingUp, roles: ['Admin', 'Facility Manager'] },

  { section: 'Administration', roles: ['Admin', 'Facility Manager', 'Resident'] },
  { name: 'Alerts & Incidents', path: '/alerts', icon: Bell, badge: '5', roles: ['Admin', 'Facility Manager'] },
  { name: 'User Management', path: '/users', icon: Users, roles: ['Admin'] },
  { name: 'Settings & Profile', path: '/settings', icon: Settings, roles: ['Admin', 'Facility Manager', 'Resident'] },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const currentRole = user?.role || 'Resident';

  // Filter items visible to current role
  const visibleNav = allNavItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(currentRole);
  });

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col border-r border-emerald-100 bg-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo header */}
        <div className="flex h-18 items-center justify-between border-b border-emerald-100/70 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-800">
                Spark<span className="text-emerald-600">Watch</span>
              </span>
              <span className="block text-[10px] font-semibold tracking-wider text-emerald-700/80 uppercase">
                Eco & Energy OS
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Role Badge in Sidebar */}
        <div className="px-5 pt-3 pb-1">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 border border-slate-200/60">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-800 truncate max-w-36">{user?.name || 'Guest User'}</span>
            </div>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
              {currentRole}
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
          {visibleNav.map((item, index) => {
            if (item.section) {
              return (
                <div
                  key={`sec-${index}`}
                  className="px-3 pt-4 pb-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase"
                >
                  {item.section}
                </div>
              );
            }

            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 shadow-xs font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4.5 w-4.5 text-emerald-600/80" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Sustainability footer card */}
        <div className="border-t border-emerald-100/70 p-4">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/50 p-3.5 border border-emerald-200/50">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Campus Green Verified</span>
            </div>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              RBAC access permissions enforced for {currentRole}.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
