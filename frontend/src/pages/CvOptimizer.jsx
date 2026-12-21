import React, { useState } from "react";
import { Sparkles, Copy, Check } from "lucide-react";
import ScoreCard from "../components/ScoreCard";

// MOCK OPTIMIZER HELPER — replace with real Flask /api/optimize-cv endpoint in a later step.
function buildMockCvSuggestions(targetRole, cvDraft) {
  const lines = cvDraft
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const sourceLines =
    lines.length > 0
      ? lines
      : [
          "Worked on data cleaning and reporting for team projects.",
          "Built dashboards and ran queries to summarize results.",
        ];

  const items = sourceLines.map((original, idx) => ({
    id: idx + 1,
    original,
    tailored: `Aligned for ${targetRole || "Target Role"}: ${original.replace(
      /^(worked on|built|helped with)\s+/i,
      "Delivered "
    )} — quantified impact and highlighted key tools used (Mock).`,
  }));

  return {
    role: targetRole.trim() || "Target Role",
    readinessScore: Math.min(90, 70 + items.length * 4),
    items,
  };
}

export default function CvOptimizer() {
  const [targetRole, setTargetRole] = useState("Data Analyst");
  const [cvDraft, setCvDraft] = useState("");
  const [result, setResult] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  function handleOptimize(e) {
    e.preventDefault();
    setResult(buildMockCvSuggestions(targetRole, cvDraft));
    setCopiedId(null);
  }

  function handleCopy(id, text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
        Mock UI preview active: generates local placeholder bullet rewrites until the Flask CV optimization route is wired.
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleOptimize}
          className="space-y-4 rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Target Job Title
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Junior AI Engineer or Data Analyst"
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Resume Bullets or Summary (one item per line)
            </label>
            <textarea
              rows={8}
              value={cvDraft}
              onChange={(e) => setCvDraft(e.target.value)}
              placeholder={"Paste bullet points or experience lines here, one per line..."}
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#6366F1] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate Mock Suggestions</span>
          </button>
        </form>

        <div className="space-y-4">
          {!result ? (
            <div className="rounded-[12px] border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                No CV suggestions generated yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Enter your target role and resume lines, then click Generate Mock Suggestions.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <ScoreCard
                title={`Tailored Fit — ${result.role}`}
                value={`${result.readinessScore}%`}
                subtitle="Mock alignment estimate before backend AI rewrite"
                badgeText="Draft Ready"
                tone="indigo"
              />

              <div className="space-y-3">
                {result.items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[12px] border border-slate-200 bg-white p-4 shadow-xs"
                  >
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                      Original
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{item.original}</p>

                    <div className="mt-3 border-t border-slate-100 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-[#6366F1]">
                          Suggested Rewrite (Mock)
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.tailored)}
                          className="inline-flex items-center gap-1 rounded-[8px] border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-900">{item.tailored}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
