import React, { useState } from "react";
import { FileCheck2, CheckCircle2, AlertTriangle } from "lucide-react";
import ScoreCard from "../components/ScoreCard";

// MOCK INTERVIEW REPORTS — replace with Flask GET /api/reports in a later step.
const MOCK_REPORTS = [
  {
    id: 1,
    role: "Data Analyst Intern",
    company: "Northstar Analytics",
    date: "2026-12-18",
    overallScore: 84,
    clarity: 86,
    technicalDepth: 82,
    strengths: [
      "Clear explanation of SQL joins and cleaning missing values.",
      "Good structure when walking through a past reporting task.",
    ],
    improvements: [
      "Include concrete baseline-to-result numbers earlier in each answer.",
      "Mention edge cases when handling duplicate or null records.",
    ],
  },
  {
    id: 2,
    role: "Junior BI & Reporting Analyst",
    company: "Meridian Retail Group",
    date: "2026-12-15",
    overallScore: 78,
    clarity: 80,
    technicalDepth: 76,
    strengths: [
      "Explained dashboard KPI choices clearly for business stakeholders.",
    ],
    improvements: [
      "Connect DAX/query choices more directly to refresh performance.",
      "Give a sharper example of resolving conflicting metric definitions.",
    ],
  },
];

export default function InterviewReports() {
  const [selectedId, setSelectedId] = useState(MOCK_REPORTS[0].id);
  const report =
    MOCK_REPORTS.find((item) => item.id === selectedId) || MOCK_REPORTS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
        Mock UI preview active: sample interview report cards until live evaluation records are stored in Flask.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 text-[#6366F1]" />
          <span className="text-sm font-semibold text-slate-900">
            Select Session Report (Mock)
          </span>
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          className="rounded-[10px] border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#6366F1] focus:outline-none sm:text-sm"
        >
          {MOCK_REPORTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.role} — {item.company} ({item.date})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ScoreCard
          title="Overall Score"
          value={`${report.overallScore}%`}
          subtitle={`${report.company} · ${report.date}`}
          badgeText={report.overallScore >= 80 ? "Strong" : "Fair"}
          tone={report.overallScore >= 80 ? "emerald" : "amber"}
        />
        <ScoreCard
          title="Communication Clarity"
          value={`${report.clarity}%`}
          subtitle="Structure & pacing (Mock)"
          badgeText="Clear"
          tone="indigo"
        />
        <ScoreCard
          title="Technical Depth"
          value={`${report.technicalDepth}%`}
          subtitle="Domain accuracy (Mock)"
          badgeText={report.technicalDepth >= 80 ? "Solid" : "Refine"}
          tone={report.technicalDepth >= 80 ? "emerald" : "amber"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Key Strengths (Mock)</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {report.strengths.map((point, idx) => (
              <li key={idx} className="rounded-[10px] bg-emerald-50/50 p-3">
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Areas to Improve (Mock)</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {report.improvements.map((point, idx) => (
              <li key={idx} className="rounded-[10px] bg-amber-50/50 p-3">
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
