import React, { useEffect, useState } from "react";
import { Settings as SettingsIcon, Server, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { checkBackendHealth } from "../services/api";

export default function Settings() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [defaultRole, setDefaultRole] = useState("Data Analyst");
  const [savedNotice, setSavedNotice] = useState(false);

  async function loadHealth() {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await checkBackendHealth();
      setHealth(res);
    } catch {
      setHealth(null);
      setErrorMsg("Could not reach Flask backend at http://127.0.0.1:5000/api/health.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHealth();
  }, []);

  function handleSavePreferences(e) {
    e.preventDefault();
    localStorage.setItem("careermatch_default_role", defaultRole);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-[#6366F1]" />
            <h2 className="text-sm font-semibold text-slate-900">Backend & API Status</h2>
          </div>
          <button
            type="button"
            onClick={loadHealth}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Recheck</span>
          </button>
        </div>

        <div className="mt-4">
          {loading ? (
            <p className="text-xs text-slate-500">Checking Flask backend...</p>
          ) : health ? (
            <div className="flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              <span>{health.message || "Connected to Flask API (http://127.0.0.1:5000)"}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-[10px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <XCircle className="h-4 w-4" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSavePreferences}
        className="space-y-4 rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-4 w-4 text-[#6366F1]" />
          <h2 className="text-sm font-semibold text-slate-900">Workspace Preferences</h2>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">
            Default Target Role
          </label>
          <input
            type="text"
            value={defaultRole}
            onChange={(e) => setDefaultRole(e.target.value)}
            placeholder="e.g., Data Analyst or Junior AI Engineer"
            className="mt-1 w-full max-w-sm rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-[10px] bg-[#6366F1] px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 sm:text-sm"
          >
            Save Preferences
          </button>
          {savedNotice && (
            <span className="text-xs font-medium text-emerald-700">Saved locally!</span>
          )}
        </div>
      </form>
    </div>
  );
}