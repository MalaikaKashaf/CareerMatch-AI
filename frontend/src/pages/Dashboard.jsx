import React from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { Target, TrendingUp, MessageSquareCheck, Award, ArrowRight } from "lucide-react";
import ScoreCard from "../components/ScoreCard";
import { MOCK_DASHBOARD_DATA } from "../services/api";

export default function Dashboard() {
  const {
    stats,
    skillImprovementTrend,
    skillGapBreakdown,
    recentAnalyses,
  } = MOCK_DASHBOARD_DATA;

  const badgeToneByStatus = {
    "Strong Match": "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Moderate Gap": "bg-amber-50 text-amber-700 border-amber-200",
    "High Gap": "bg-rose-50 text-rose-700 border-rose-200",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-[#6366F1]">Mock Preview Data</p>
          <p className="text-sm text-slate-600">
            Visualizing sample match & interview metrics before connecting Flask endpoints.
          </p>
        </div>
        <Link
          to="/analyze"
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#6366F1] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
        >
          <span>Analyze a Job</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ScoreCard
          title="Jobs Analyzed"
          value={stats.totalJobsAnalyzed}
          subtitle="Sample baseline"
          badgeText="Active"
          tone="indigo"
          icon={Target}
        />
        <ScoreCard
          title="Avg Match Score"
          value={`${stats.averageMatchScore}%`}
          subtitle="CV vs. JD fit"
          badgeText="Strong"
          tone="emerald"
          icon={TrendingUp}
        />
        <ScoreCard
          title="Interviews Completed"
          value={stats.interviewsCompleted}
          subtitle="Practice sessions"
          badgeText="In Progress"
          tone="amber"
          icon={MessageSquareCheck}
        />
        <ScoreCard
          title="Avg Interview Score"
          value={`${stats.averageInterviewScore}%`}
          subtitle="Mock evaluation"
          badgeText="Strong"
          tone="emerald"
          icon={Award}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Skill & Interview Score Trend
            </h2>
            <p className="text-xs text-slate-500">
              Progression across recent mock practice runs
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={skillImprovementTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="session" tick={{ fontSize: 12, fill: "#64748B" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748B" }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#6366F1"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#6366F1" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Skill Match Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Alignment percentage by core skill area
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillGapBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="skill" tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#64748B" }} />
                <Tooltip />
                <Bar dataKey="match" fill="#6366F1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Analyses
            </h2>
            <p className="text-xs text-slate-500">
              Sample entries until live database records are connected
            </p>
          </div>
          <Link
            to="/history"
            className="text-xs font-medium text-[#6366F1] hover:underline"
          >
            View history
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4">Company</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Match</th>
                <th className="pb-3 pr-4">Interview</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentAnalyses.map((row) => (
                <tr key={row.id} className="text-slate-700">
                  <td className="py-3 pr-4 font-medium text-slate-900">
                    {row.jobTitle}
                  </td>
                  <td className="py-3 pr-4">{row.company}</td>
                  <td className="py-3 pr-4 text-xs text-slate-500">{row.date}</td>
                  <td className="py-3 pr-4 font-medium">{row.matchScore}%</td>
                  <td className="py-3 pr-4">{row.interviewScore}%</td>
                  <td className="py-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        badgeToneByStatus[row.status] ||
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
