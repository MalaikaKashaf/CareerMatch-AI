import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FileSearch,
  Sparkles,
  MessageSquare,
  FileCheck2,
  History,
  Settings,
  X,
  Briefcase,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "New Job Analysis", path: "/analyze", icon: FileSearch },
  { label: "CV Optimizer", path: "/cv-optimizer", icon: Sparkles },
  { label: "Mock Interview", path: "/interview", icon: MessageSquare },
  { label: "Interview Reports", path: "/report", icon: FileCheck2 },
  { label: "Application History", path: "/history", icon: History },
  { label: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 flex h-screen w-64 flex-col bg-[#0F172A] text-slate-300 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#6366F1] text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">
                CareerMatch AI
              </p>
              <p className="text-[11px] text-slate-400">Match. Prepare. Get hired.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-[10px] p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#6366F1] text-white"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="rounded-[12px] border border-slate-800 bg-slate-900/80 p-3">
            <p className="text-xs font-medium text-slate-200">Workspace Mode</p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Preview UI with mock data
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
