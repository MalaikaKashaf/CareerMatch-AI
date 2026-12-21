import React, { useState } from "react";
import { Sparkles, CheckCircle2, AlertCircle, FileText, Loader2 } from "lucide-react";
import ScoreCard from "../components/ScoreCard";
import { analyzeJobMatch } from "../services/api";

export default function JobAnalysis() {
  const [jobTitle, setJobTitle] = useState("Data Analyst");
  const [company, setCompany] = useState("Sample Tech Co.");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await analyzeJobMatch({
        jobTitle,
        company,
        jobDescription,
        resumeText,
      });
      setResult(response.data);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Could not reach Flask backend at http://127.0.0.1:5000/api/analyze.";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  }

  const badgeTone =
    result?.status === "Strong Match"
      ? "emerald"
      : result?.status === "High Gap"
        ? "rose"
        : "amber";

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
        Connected to Flask <code className="font-semibold">POST /api/analyze</code> — saves results to SQLite and uses Gemini when <code className="font-semibold">GEMINI_API_KEY</code> is configured.
      </div>

      {errorMsg && (
        <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#6366F1]" />
            <h2 className="text-sm font-semibold text-slate-900">
              Job & Resume Details
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Target Role
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Data Analyst"
                className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Company Name
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Acme Analytics"
                className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Job Description
            </label>
            <textarea
              rows={5}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description here..."
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Resume / CV Text
            </label>
            <textarea
              rows={5}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume summary, skills, and experience..."
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#6366F1] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>{loading ? "Analyzing..." : "Analyze Match"}</span>
          </button>
        </form>

        <div className="space-y-4">
          {!result ? (
            <div className="rounded-[12px] border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                No analysis result yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Enter a job description and/or resume text, then click Analyze Match.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <ScoreCard
                title={`${result.jobTitle} — ${result.company}`}
                value={`${result.matchScore}%`}
                subtitle={`${result.summary} (Engine: ${result.source || "saved"})`}
                badgeText={result.status}
                tone={badgeTone}
              />

              <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Matched Skills</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(result.matchedSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span>Skill Gaps to Address</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(result.missingSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
