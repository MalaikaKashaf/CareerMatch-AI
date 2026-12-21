import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History, Search, Loader2 } from "lucide-react";
import { fetchAnalysisHistory } from "../services/api";

export default function ApplicationHistory() {
  const [records, setRecords] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    fetchAnalysisHistory()
      .then((res) => {
        if (active) {
          setRecords(Array.isArray(res?.data) ? res.data : []);
          setErrorMsg("");
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err?.response?.data?.message ||
              "Could not load saved history from Flask ([http://127.0.0.1:5000/api/history](http://127.0.0.1:5000/api/history))."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = records.filter((entry) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (entry.jobTitle || "").toLowerCase().includes(q) ||
      (entry.company || "").toLowerCase().includes(q) ||
      (entry.status || "").toLowerCase().includes(q)
    );
  });

  const statusClasses = {
    "Strong Match": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Moderate Gap": "bg-amber-50 text-amber-700 border-amber-200",
    "High Gap": "bg-rose-50 text-rose-700 border-rose-200",
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
        Connected to Flask <code className="font-semibold">GET /api/history</code> — showing saved analyses from SQLite.
      </div>

      {errorMsg && (
        <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#6366F1]"/>
            <h2 className="text-sm font-semibold text-slate-900">
              Saved Job Analyses
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400"/>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter role or company..."
              className="w-full rounded-[10px] border border-slate-300 py-1.5 pr-3 pl-9 text-xs text-slate-900 focus:border-[#6366F1] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#6366F1]"/>
            <span>Loading saved analyses...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[10px] border border-dashed border-slate-200 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No saved job analyses yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Run an analysis on the{" "}
              <Link className="font-medium text-[#6366F1] hover:underline" to="/analyze">
                New Job Analysis
              </Link>{" "}
              page to store your first record.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Company</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Match Score</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.id} className="text-slate-700">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {row.jobTitle}
                    </td>
                    <td className="py-3 pr-4">{row.company}</td>
                    <td className="py-3 pr-4 text-xs text-slate-500">{row.date}</td>
                    <td className="py-3 pr-4 font-medium">{row.matchScore}%</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          statusClasses[row.status] ||
                          "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link className="text-xs font-medium text-[#6366F1] hover:underline" to="/report">
                        View Report
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
