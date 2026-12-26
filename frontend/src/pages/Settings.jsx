import React, { useState } from "react";
import { Settings as SettingsIcon, CheckCircle2, RefreshCw, Trash2, Save } from "lucide-react";
import { checkBackendHealth } from "../services/api";

const STORAGE_KEY = "careermatch_user_settings_v1";

const DEFAULT_SETTINGS = {
  fullName: "Malaika Kashaf",
  defaultRole: "Junior AI Engineer",
  experienceLevel: "Entry-Level / Fresh Graduate",
  targetMarket: "Saudi Arabia & Remote",
};

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function Settings() {
  const [form, setForm] = useState(loadSavedSettings);
  const [savedBanner, setSavedBanner] = useState("");
  const [testingApi, setTestingApi] = useState(false);
  const [apiCheckMsg, setApiCheckMsg] = useState("");

  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL || "https://malaiqakashaf.pythonanywhere.com";

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSavedBanner("");
  }

  function handleSave(e) {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    setSavedBanner("Preferences saved to browser storage.");
  }

  function handleReset() {
    localStorage.removeItem(STORAGE_KEY);
    setForm(DEFAULT_SETTINGS);
    setSavedBanner("Reset preferences to default values.");
  }

  async function handleTestApi() {
    setTestingApi(true);
    setApiCheckMsg("");
    try {
      await checkBackendHealth();
      setApiCheckMsg("Connected: Flask API responded cleanly.");
    } catch {
      setApiCheckMsg("Connection check failed: verify Flask server or CORS.");
    } finally {
      setTestingApi(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
        Manage your profile preferences and verify the live Flask backend connection.
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-[12px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{savedBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4 text-[#6366F1]" />
            <h2 className="text-sm font-semibold text-slate-900">
              Candidate Preferences
            </h2>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Display Name
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Primary Target Role
            </label>
            <select
              value={form.defaultRole}
              onChange={(e) => handleChange("defaultRole", e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            >
              <option value="Junior AI Engineer">Junior AI Engineer</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="Software Engineer">Software Engineer</option>
              <option value="Digital Marketing Specialist">Digital Marketing Specialist</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Experience Level
            </label>
            <input
              type="text"
              value={form.experienceLevel}
              onChange={(e) => handleChange("experienceLevel", e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Target Job Market
            </label>
            <input
              type="text"
              value={form.targetMarket}
              onChange={(e) => handleChange("targetMarket", e.target.value)}
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#6366F1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
            >
              <Save className="h-4 w-4" />
              <span>Save Settings</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm"
            >
              <Trash2 className="h-4 w-4" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </form>

        <div className="space-y-4 rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">
            Backend & Deployment Info
          </h2>

          <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
            <p className="font-medium text-slate-900">Flask API Base URL</p>
            <p className="mt-1 break-all font-mono text-[11px] text-[#6366F1]">
              {apiBaseUrl}
            </p>
          </div>

          <button
            type="button"
            onClick={handleTestApi}
            disabled={testingApi}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${testingApi ? "animate-spin" : ""}`} />
            <span>{testingApi ? "Testing..." : "Test Backend Connection"}</span>
          </button>

          {apiCheckMsg && (
            <p className="rounded-[10px] bg-slate-100 p-3 text-xs font-medium text-slate-800">
              {apiCheckMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
