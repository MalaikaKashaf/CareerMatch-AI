import React, { useState } from "react";
import { MessageSquare, Send, RotateCcw, Loader2 } from "lucide-react";
import ScoreCard from "../components/ScoreCard";
import { evaluateInterviewAnswer } from "../services/api";

const SAMPLE_QUESTIONS = {
  "Data Analyst": [
    "Walk me through how you clean messy tabular data before building a report or dashboard.",
    "How do you explain a sudden drop in a key metric to a non-technical stakeholder?",
    "Tell me about a time you used SQL or Python to answer a practical business question.",
  ],
  "Junior AI Engineer": [
    "How do you evaluate whether a model or prompt change actually improved results?",
    "How do you handle edge cases, missing inputs, or API failures in an AI workflow?",
    "Explain a technical project you built from initial idea to working prototype.",
  ],
};

export default function MockInterview() {
  const roles = Object.keys(SAMPLE_QUESTIONS);
  const [role, setRole] = useState(roles[0]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const questions = SAMPLE_QUESTIONS[role];
  const currentQuestion = questions[questionIndex % questions.length];

  function handleRoleChange(nextRole) {
    setRole(nextRole);
    setQuestionIndex(0);
    setAnswer("");
    setReview(null);
    setErrorMsg("");
  }

  async function handleEvaluate(e) {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await evaluateInterviewAnswer({
        role,
        question: currentQuestion,
        answer,
      });
      setReview(response.data);
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          "Could not reach Flask backend at http://127.0.0.1:5000/api/interview/evaluate."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleNextQuestion() {
    setQuestionIndex((prev) => (prev + 1) % questions.length);
    setAnswer("");
    setReview(null);
    setErrorMsg("");
  }

  const tone =
    (review?.score || 0) >= 80
      ? "emerald"
      : (review?.score || 0) >= 65
        ? "amber"
        : "rose";

  const overallBadge =
    (review?.score || 0) >= 80
      ? "Strong"
      : (review?.score || 0) >= 65
        ? "Good"
        : "Refine";

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-slate-700">
        Connected to Flask <code className="font-semibold">POST /api/interview/evaluate</code> — saves evaluations to SQLite and uses Gemini when <code className="font-semibold">GEMINI_API_KEY</code> is configured.
      </div>

      {errorMsg && (
        <div className="rounded-[12px] border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleEvaluate}
          className="space-y-4 rounded-[12px] border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#6366F1]" />
              <h2 className="text-sm font-semibold text-slate-900">
                Practice Session
              </h2>
            </div>

            <select
              value={role}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="rounded-[10px] border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#6366F1] focus:outline-none"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-[12px] border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wide text-[#6366F1]">
              Question {(questionIndex % questions.length) + 1} of {questions.length}
            </p>
            <p className="mt-1.5 text-sm font-medium text-slate-900">
              {currentQuestion}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Your Response
            </label>
            <textarea
              rows={6}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Draft your answer using context, actions taken, and outcome..."
              className="mt-1 w-full rounded-[10px] border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#6366F1] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{loading ? "Evaluating..." : "Evaluate Answer"}</span>
            </button>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Next Question</span>
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {!review ? (
            <div className="rounded-[12px] border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                No response score yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Type an answer on the left and click Evaluate Answer.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <ScoreCard
                title={`Evaluation — ${review.role}`}
                value={`${review.score}%`}
                subtitle={`${review.feedback} (Engine: ${review.source || "saved"})`}
                badgeText={overallBadge}
                tone={tone}
              />

              <div className="grid grid-cols-2 gap-4">
                <ScoreCard
                  badgeText="Saved"
                  subtitle="Structure & flow"
                  title="Clarity"
                  tone="indigo"
                  value={`${review.clarity}%`}
                />
                <ScoreCard
                  badgeText="Saved"
                  subtitle="Domain accuracy"
                  title="Technical Depth"
                  tone={tone}
                  value={`${review.technicalDepth}%`}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}