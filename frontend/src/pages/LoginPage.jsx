import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Lock, Mail, ArrowRight, ShieldCheck, Leaf, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@sparkwatch.io');
  const [password, setPassword] = useState('password123');
  const [loginRole, setLoginRole] = useState('Admin');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userData = await login(email, password, loginRole);
      // Redirect based on role
      if (userData.role === 'Admin') {
        navigate('/dashboard');
      } else if (userData.role === 'Facility Manager') {
        navigate('/buildings');
      } else {
        // Resident
        navigate('/live-monitoring');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const setRoleDemo = (demoEmail, role) => {
    setEmail(demoEmail);
    setPassword('password123');
    setLoginRole(role);
    setError('');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left decorative branding column */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-950 p-12 text-white relative overflow-hidden">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md text-emerald-400 border border-white/10 shadow-lg">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-white">
              Spark<span className="text-emerald-400">Watch</span>
            </span>
            <span className="block text-xs font-semibold tracking-wider text-emerald-300 uppercase">
              Energy & Water OS
            </span>
          </div>
        </div>

        <div className="relative z-10 my-auto max-w-lg space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-400/30">
            <Leaf className="h-3.5 w-3.5" />
            <span>Intelligent Campus Sustainability</span>
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
            Role-Based Access for Admins, Facility Wardens & Residents.
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Secure JWT authentication with bcrypt password hashing. Real-time consumption telemetry across institutional facilities.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div>
              <span className="text-2xl font-bold text-white">3 Roles</span>
              <p className="text-xs text-slate-400">Admin, Facility Mgr, Resident</p>
            </div>
            <div>
              <span className="text-2xl font-bold text-white">JWT 256</span>
              <p className="text-xs text-slate-400">Zero Plaintext Passwords</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Role-Based Access Control & MongoDB Atlas Powered</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile brand header */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Zap className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-slate-900">SparkWatch</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Sign In to Spark Watch
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your credentials to access your dashboard
          </p>

          {error && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {/* Login Role Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Login As
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {[
                  { value: 'Admin', label: '👑 Admin', color: 'emerald' },
                  { value: 'Facility Manager', label: '🏢 Manager', color: 'teal' },
                  { value: 'Resident', label: '🏠 Resident', color: 'sky' },
                ].map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => { setLoginRole(r.value); setError(''); }}
                    className={`rounded-xl border p-2 text-center text-xs font-semibold transition-colors cursor-pointer ${
                      loginRole === r.value
                        ? `border-${r.color}-500 bg-${r.color}-50 text-${r.color}-800 ring-2 ring-${r.color}-500/30`
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                    style={loginRole === r.value ? {
                      borderColor: r.color === 'emerald' ? '#10b981' : r.color === 'teal' ? '#14b8a6' : '#0ea5e9',
                      backgroundColor: r.color === 'emerald' ? '#ecfdf5' : r.color === 'teal' ? '#f0fdfa' : '#f0f9ff',
                      color: r.color === 'emerald' ? '#065f46' : r.color === 'teal' ? '#134e4a' : '#075985',
                    } : {}}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Institutional Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
              </div>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 placeholder-slate-400 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Sign In as {loginRole}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Switcher */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <span className="block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Quick Role Test (Click to Autofill)
            </span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRoleDemo('admin@sparkwatch.io', 'Admin')}
                className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2 text-center text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                👑 Admin
              </button>
              <button
                type="button"
                onClick={() => setRoleDemo('manager@sparkwatch.io', 'Facility Manager')}
                className="rounded-xl border border-teal-200 bg-teal-50/70 p-2 text-center text-xs font-semibold text-teal-800 hover:bg-teal-100 transition-colors cursor-pointer"
              >
                🏢 Facility Mgr
              </button>
              <button
                type="button"
                onClick={() => setRoleDemo('resident@sparkwatch.io', 'Resident')}
                className="rounded-xl border border-sky-200 bg-sky-50/70 p-2 text-center text-xs font-semibold text-sky-800 hover:bg-sky-100 transition-colors cursor-pointer"
              >
                🏠 Resident
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-emerald-600 hover:underline">
              Register as Resident
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
