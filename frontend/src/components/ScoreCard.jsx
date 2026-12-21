import React from "react";

export default function ScoreCard({
  title,
  value,
  subtitle,
  badgeText,
  tone = "indigo",
  icon: Icon,
}) {
  const badgeClasses = {
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    indigo: "bg-indigo-50 text-[#6366F1] border-indigo-200",
  };

  return (
    <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
        </div>
        {Icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-indigo-50 text-[#6366F1]">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitle || badgeText) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {subtitle && <span className="text-xs text-slate-500">{subtitle}</span>}
          {badgeText && (
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                badgeClasses[tone] || badgeClasses.indigo
              }`}
            >
              {badgeText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
