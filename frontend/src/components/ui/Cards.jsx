import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export function StatCard({ title, value, unit, change, period, icon: Icon, color = "emerald" }) {
  const isPositiveSaving = change < 0; // for energy/water, reduction is positive

  const colorVariants = {
    emerald: {
      bg: "bg-emerald-500/10",
      text: "text-emerald-600",
      border: "border-emerald-100",
    },
    sky: {
      bg: "bg-sky-500/10",
      text: "text-sky-600",
      border: "border-sky-100",
    },
    amber: {
      bg: "bg-amber-500/10",
      text: "text-amber-600",
      border: "border-amber-100",
    },
    teal: {
      bg: "bg-teal-500/10",
      text: "text-teal-600",
      border: "border-teal-100",
    },
    rose: {
      bg: "bg-rose-500/10",
      text: "text-rose-600",
      border: "border-rose-100",
    }
  };

  const scheme = colorVariants[color] || colorVariants.emerald;

  return (
    <div className={`rounded-2xl bg-white p-5 sm:p-6 shadow-xs border ${scheme.border} transition-all hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <p className="text-xs sm:text-sm font-medium text-slate-500">{title}</p>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${scheme.bg} ${scheme.text}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {unit && <span className="text-xs sm:text-sm font-semibold text-slate-500">{unit}</span>}
      </div>
      {(change !== undefined || period) && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          {change !== undefined && (
            <span
              className={`flex items-center font-bold ${
                isPositiveSaving ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {isPositiveSaving ? (
                <ArrowDownRight className="h-4 w-4" />
              ) : (
                <ArrowUpRight className="h-4 w-4" />
              )}
              {Math.abs(change)}%
            </span>
          )}
          {period && <span className="text-slate-400">{period}</span>}
        </div>
      )}
    </div>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-slate-500 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, action, children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-slate-100 bg-white p-5 sm:p-6 shadow-xs ${className}`}>
      {(title || subtitle || action) && (
        <div className="mb-5 flex items-center justify-between">
          <div>
            {title && <h3 className="font-semibold text-slate-900 text-base">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatusBadge({ status, type = "normal" }) {
  const getStyles = () => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'online':
      case 'resolved':
      case 'leading':
      case 'on track':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'investigating':
      case 'warning':
      case 'needs push':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'offline':
      case 'critical':
      case 'alert zone':
      case 'unresolved':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStyles()}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, message, actionText, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>
      {actionText && (
        <button
          onClick={onAction}
          className="mt-5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
