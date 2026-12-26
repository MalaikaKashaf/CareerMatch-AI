import React, { useEffect, useState } from "react";
import { FileCheck2, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import ScoreCard from "../components/ScoreCard";
import api from "../services/api";

const FALLBACK_REPORTS = [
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

function normalizeReports(payload) {
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.reports)
      ? payload.reports
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  return rawList.map((item, idx) => {
    const overallScore = Number(
      item.overallScore ?? item.overall_score ?? item.score ?? 75
    );
    const clarity = Number(
      item.clarity ?? item.communicationClarity ?? overallScore
    );
    const technicalDepth = Number(
      item.technicalDepth ?? item.technical_depth ?? overallScore
    );

    const strengths =
      Array.isArray(item.strengths) && item.strengths.length > 0
        ? item.strengths
        : item.feedback
          ? [item.feedback]
          : ["Structured response addressing the core interview prompt."];

    const improvements =
      Array.isArray(item.improvements) && item.improvements.length > 0
        ? item.improvements
        : [
            "Add quantified metrics and concrete outcomes to strengthen impact.",
          ];

    return {
      id: item.id ?? idx + 1,
      role: item.role || item.target_role || "Mock Interview Session",
      company: item.company || item.source || "CareerMatch AI",
      date: item.date || item.created_at || "Recent",
      overallScore,
      clarity,
      technicalDepth,
      strengths,
      improvements,
    };
  });
}

export default function InterviewReports() {
  const [reports, setReports] = useState(FALLBACK_REPORTS);
  const [selectedId, setSelectedId] = useState(FALLBACK_REPORTS[0].id);
  const [loading, setLoading] = useState(true);
  const [isLiveData, setIsLiveData] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadReports() {
      setLoading(true);
      const endpoints = ["/api/interview/reports", "/api/reports"];

      for (const path of endpoints) {
        try {
          const res = await api.get(path);
          const normalized = normalizeReports(res?.data);
          if (active && normalized.length > 0) {
            setReports(normalized);
            setSelectedId(normalized[0].id);
            setIsLiveData(true);
            setLoading(false);
            return;
          }
        } catch {
          // Try next endpoint or keep fallback reports
        }
      }

      if (active) {
        setIsLiveData(false);
        setLoading(false);
      }
    }

    loadReports();
    return () => {
      active = false;
    };
  }, []);

  const report =
    reports.find((item) => item.id === selectedId) || reports[0];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
        {isLiveData
          ? "Showing saved interview evaluation reports synced from the Flask backend."
          : "Showing starter interview reports until new live evaluations are recorded."}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 text-[#6366F1]" />
          <span className="text-sm font-semibold text-slate-900">
            Select Session Report
          </span>
          {loading && <Loader2 className="h-4 w-4 animate-spin text-[#6366F1]" />}
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          className="rounded-[10px] border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#6366F1] focus:outline-none sm:text-sm"
        >
          {reports.map((item) => (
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
          subtitle="Structure & pacing"
          badgeText="Clear"
          tone="indigo"
        />
        <ScoreCard
          title="Technical Depth"
          value={`${report.technicalDepth}%`}
          subtitle="Domain accuracy"
          badgeText={report.technicalDepth >= 80 ? "Solid" : "Refine"}
          tone={report.technicalDepth >= 80 ? "emerald" : "amber"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Key Strengths</span>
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
            <span>Areas to Improve</span>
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