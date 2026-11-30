import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  User,
  LogOut,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function Navbar({ onMenuClick }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentAlerts = async () => {
      try {
        const res = await api.get('/alerts');
        if (res.data?.success) {
          setRecentAlerts(res.data.data.slice(0, 5));
        }
      } catch (err) {
        // silently fallback if unauthenticated
      }
    };
    if (user) {
      fetchRecentAlerts();
    }
  }, [user]);

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const unreadCount = recentAlerts.filter((a) => a.status === 'Unresolved').length;

  return (
    <header className="sticky top-0 z-30 flex h-18 w-full items-center justify-between border-b border-emerald-100/70 bg-white/95 px-4 sm:px-6 backdrop-blur-md">
      {/* Left side: Hamburger button + Search */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden md:block w-72 lg:w-96">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search meters, buildings, rooms or alerts..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-800 placeholder-slate-400 transition-all focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Right side: Green badge + Notifications + Profile dropdown */}
      <div className="flex items-center gap-3">
        {/* Real-time status chip */}
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Role: {user?.role || 'Guest'}</span>
        </div>

        {/* Notifications toggle */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl z-50">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-semibold text-slate-800 text-sm">System Alerts & Notices</h3>
                <Link to="/alerts" onClick={() => setShowNotifications(false)} className="text-xs text-emerald-600 font-medium hover:underline">
                  View all ({recentAlerts.length})
                </Link>
              </div>
              <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto">
                {recentAlerts.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-400">No active alerts recorded.</p>
                ) : (
                  recentAlerts.map((a) => (
                    <div key={a._id} className="flex gap-3 rounded-xl bg-slate-50 p-2.5 text-xs hover:bg-slate-100/80 transition-colors">
                      <AlertTriangle className={`h-4 w-4 shrink-0 mt-0.5 ${a.alertType === 'Critical' ? 'text-rose-600' : 'text-amber-500'}`} />
                      <div>
                        <p className="font-semibold text-slate-900">{a.title}</p>
                        <p className="text-slate-600 text-[11px] line-clamp-2">{a.message}</p>
                        <span className="text-[10px] text-slate-400">{new Date(a.createdAt).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 rounded-xl border border-slate-200 p-1.5 sm:px-3 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 font-bold text-emerald-700 text-xs">
              {getInitials(user?.name)}
            </div>
            <div className="hidden text-left md:block">
              <span className="block text-xs font-semibold text-slate-800">
                {user?.name || 'Authorized User'}
              </span>
              <span className="block text-[10px] text-slate-400">
                {user?.role || 'Resident'}
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl z-50">
              <div className="px-3 py-2 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-800">{user?.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                <span className="mt-1 inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {user?.role}
                </span>
              </div>
              <div className="py-1">
                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Account Settings</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
