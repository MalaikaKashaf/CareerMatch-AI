import React from "react";
import { Link } from "react-router-dom";
import { Menu, Plus } from "lucide-react";

export default function Navbar({
  title = "Overview",
  backendStatus = "checking",
  onOpenSidebar,
}) {
  const statusStyles = {
    online: "bg-emerald-50 text-emerald-700 border-emerald-200",
    offline: "bg-amber-50 text-amber-700 border-amber-200",
    checking: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const statusLabels = {
    online: "API Connected",
    offline: "API Offline",
    checking: "Checking API",
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-[10px] border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>
        <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`hidden rounded-full border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
            statusStyles[backendStatus] || statusStyles.checking
          }`}
        >
          {statusLabels[backendStatus] || statusLabels.checking}
        </span>

        <Link
          to="/analyze"
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#6366F1] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-500 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Analysis</span>
        </Link>
      </div>
    </header>
  );
}
