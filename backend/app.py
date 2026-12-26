import time
﻿import json
import os
from datetime import datetime, timezone

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from google import genai

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ["https://career-match-ai-gamma-sooty.vercel.app", "http://localhost:5173", "http://localhost:4178"]}})

os.makedirs(app.instance_path, exist_ok=True)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(
    app.instance_path, "careermatch.db"
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


class JobAnalysisRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    job_title = db.Column(db.String(160), nullable=False)
    company = db.Column(db.String(160), nullable=False)
    match_score = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(64), nullable=False)
    matched_skills_json = db.Column(db.Text, nullable=False)
    missing_skills_json = db.Column(db.Text, nullable=False)
    summary = db.Column(db.Text, nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    def to_dict(self):
        return {
            "id": self.id,
            "jobTitle": self.job_title,
            "company": self.company,
            "matchScore": self.match_score,
            "status": self.status,
            "matchedSkills": json.loads(self.matched_skills_json),
            "missingSkills": json.loads(self.missing_skills_json),
            "summary": self.summary,
            "date": self.created_at.strftime("%Y-%m-%d"),
            "createdAt": self.created_at.isoformat(),
        }


class InterviewSessionRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    role = db.Column(db.String(160), nullable=False)
    question = db.Column(db.Text, nullable=False)
    answer = db.Column(db.Text, nullable=False)
    score = db.Column(db.Integer, nullable=False)
    clarity = db.Column(db.Integer, nullable=False)
    technical_depth = db.Column(db.Integer, nullable=False)
    feedback = db.Column(db.Text, nullable=False)
    strengths_json = db.Column(db.Text, nullable=False)
    improvements_json = db.Column(db.Text, nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    def to_dict(self):
        return {
            "id": self.id,
            "role": self.role,
            "question": self.question,
            "answer": self.answer,
            "score": self.score,
            "clarity": self.clarity,
            "technicalDepth": self.technical_depth,
            "feedback": self.feedback,
            "strengths": json.loads(self.strengths_json),
            "improvements": json.loads(self.improvements_json),
            "date": self.created_at.strftime("%Y-%m-%d"),
            "createdAt": self.created_at.isoformat(),
        }


with app.app_context():
    db.create_all()


def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_api_key_here":
        return None
    return genai.Client(api_key=api_key, http_options={'api_version': 'v1beta'})


def generate_with_retry(client, primary_model, prompt):
    models_to_try = [primary_model]
    if primary_model != "gemini-3.5-flash-lite":
        models_to_try.append("gemini-3.5-flash-lite")

    last_err = None
    for model in models_to_try:
        for attempt in range(2):
            try:
                return client.models.generate_content(model=model, contents=prompt)
            except Exception as e:
                last_err = e
                print(f"[Gemini Retry] model={model} attempt={attempt+1} error={e}")
                if attempt == 0:
                    time.sleep(1.5)
    raise last_err


def fallback_analysis(job_title, company, jd_text, cv_text):
    combined = f"{jd_text} {cv_text}".lower()
    candidates = [
        ("Python", "python"),
        ("SQL", "sql"),
        ("Power BI", "power bi"),
        ("Machine Learning", "machine learning"),
        ("Git", "git"),
        ("Docker", "docker"),
        ("Cloud", "cloud"),
    ]
    matched = [label for label, token in candidates if token in combined]
    missing = [label for label, token in candidates if token not in combined][:4]

    if not matched:
        matched = ["Core Problem Solving"]
    if not missing:
        missing = ["Domain-Specific Tooling"]

    score = round(min(94.0, max(45.0, 52.0 + len(matched) * 6.5 - len(missing) * 2.5)), 1)
    status = "Strong Match" if score >= 75 else ("Moderate Gap" if score >= 58 else "High Gap")

    return {
        "matchScore": score,
        "status": status,
        "matchedSkills": matched,
        "missingSkills": missing,
        "summary": (
            f"Rule-based fallback summary for {job_title or 'Target Role'} at "
            f"{company or 'Target Company'} (set a valid GEMINI_API_KEY in .env for Gemini AI analysis)."
        ),
    }


def analyze_with_gemini(job_title, company, jd_text, cv_text):
    client = get_gemini_client()
    if client is None:
        return fallback_analysis(job_title, company, jd_text, cv_text), "fallback"

    model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash").strip() or "gemini-3.5-flash"
    prompt = f"""
Evaluate how well the candidate's CV matches the job description.
Return ONLY valid JSON with keys:
- matchScore (number 0 to 100)
- status ("Strong Match", "Moderate Gap", or "High Gap")
- matchedSkills (array of strings)
- missingSkills (array of strings)
- summary (short 1-2 sentence assessment)

Role: {job_title}
Company: {company}
Job Description:
{jd_text}

Candidate CV:
{cv_text}
""".strip()

    try:
        response = generate_with_retry(client, model_name, prompt)
        raw_text = (response.text or "").strip()
        if raw_text.startswith("```"):
            lines = raw_text.splitlines()
            raw_text = "\n".join(lines[1:-1]).strip()
        parsed = json.loads(raw_text)
        score = float(parsed.get("matchScore", 70))
        matched = parsed.get("matchedSkills") or []
        missing = parsed.get("missingSkills") or []
        status = parsed.get("status") or (
            "Strong Match" if score >= 75 else ("Moderate Gap" if score >= 58 else "High Gap")
        )
        summary = parsed.get("summary") or "AI evaluation completed."
        return {
            "matchScore": round(min(100.0, max(0.0, score)), 1),
            "status": status,
            "matchedSkills": [str(x) for x in matched],
            "missingSkills": [str(x) for x in missing],
            "summary": str(summary),
        }, "gemini"
    except Exception:
        return fallback_analysis(job_title, company, jd_text, cv_text), "fallback"


def fallback_cv_optimization(target_role, lines):
    items = []
    for idx, original in enumerate(lines, start=1):
        cleaned = original.lstrip("-*• ").strip()
        tailored = (
            f"For {target_role}: {cleaned} — structured with clear action verbs and "
            f"measurable impact (fallback rewrite; set GEMINI_API_KEY for Gemini AI)."
        )
        items.append({"id": idx, "original": original, "tailored": tailored})

    return {
        "role": target_role,
        "readinessScore": min(92, 72 + len(items) * 4),
        "items": items,
    }


def optimize_cv_with_gemini(target_role, lines):
    client = get_gemini_client()
    if client is None:
        return fallback_cv_optimization(target_role, lines), "fallback"

    model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash").strip() or "gemini-3.5-flash"
    prompt = f"""
Rewrite the following CV bullet points for a candidate targeting "{target_role}".
Keep each bullet truthful to the original wording without inventing fake metrics; use strong action verbs and clarity.
Return ONLY valid JSON with keys:
- readinessScore (integer 0 to 100)
- items (array of objects with keys "original" and "tailored")

Bullets:
{json.dumps(lines)}
""".strip()

    try:
        response = generate_with_retry(client, model_name, prompt)
        raw_text = (response.text or "").strip()
        if raw_text.startswith("```"):
            lines_out = raw_text.splitlines()
            raw_text = "\n".join(lines_out[1:-1]).strip()
        parsed = json.loads(raw_text)
        raw_items = parsed.get("items") or []
        formatted_items = []
        for idx, line in enumerate(lines, start=1):
            match_item = raw_items[idx - 1] if idx - 1 < len(raw_items) else {}
            tailored_text = str(
                match_item.get("tailored")
                or fallback_cv_optimization(target_role, [line])["items"][0]["tailored"]
            )
            formatted_items.append({
                "id": idx,
                "original": line,
                "tailored": tailored_text,
            })
        score = int(parsed.get("readinessScore", 80))
        return {
            "role": target_role,
            "readinessScore": min(100, max(0, score)),
            "items": formatted_items,
        }, "gemini"
    except Exception:
        return fallback_cv_optimization(target_role, lines), "fallback"


def eval_interview_logic(role, question, answer):
    client = get_gemini_client()
    words = len((answer or "").split())
    base_score = int(min(92, max(54, 58 + words * 1.2)))
    fallback = {
        "score": base_score,
        "clarity": min(95, base_score + 2),
        "technicalDepth": max(50, base_score - 2),
        "feedback": "Answer evaluated with structured fallback scoring. Add concrete tools and outcomes for a stronger response.",
        "strengths": ["Addressed the question directly."],
        "improvements": ["Add specific tools/methods and measurable results."],
    }
    if client is None:
        return fallback, "fallback"
    try:
        model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash").strip() or "gemini-3.5-flash"
        prompt = (
            f"Evaluate this interview answer for {role}. "
            "Return ONLY valid JSON with keys: score (0-100 int), clarity (0-100 int), "
            "technicalDepth (0-100 int), feedback (str), strengths (list of str), improvements (list of str).\n"
            f"Question: {question}\nAnswer: {answer}"
        )
        resp = generate_with_retry(client, model_name, prompt)
        txt = (resp.text or "").strip()
        if txt.startswith("```"):
            txt = "\n".join(txt.splitlines()[1:-1]).strip()
        p = json.loads(txt)
        sc = int(p.get("score", base_score))
        return {
            "score": min(100, max(0, sc)),
            "clarity": min(100, max(0, int(p.get("clarity", sc)))),
            "technicalDepth": min(100, max(0, int(p.get("technicalDepth", sc)))),
            "feedback": str(p.get("feedback") or fallback["feedback"]),
            "strengths": [str(x) for x in (p.get("strengths") or fallback["strengths"])],
            "improvements": [str(x) for x in (p.get("improvements") or fallback["improvements"])],
        }, "gemini"
    except Exception:
        return fallback, "fallback"


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "success", "message": "CareerMatch AI Backend is running"})


@app.route("/api/analyze", methods=["POST"])
def analyze_job():
    data = request.get_json(silent=True) or {}
    job_title = (data.get("jobTitle") or "").strip() or "Target Role"
    company = (data.get("company") or "").strip() or "Target Company"
    jd_text = (data.get("jobDescription") or "").strip()
    cv_text = (data.get("resumeText") or "").strip()

    if not jd_text and not cv_text:
        return jsonify({
            "status": "error",
            "message": "Please provide a job description or resume text.",
        }), 400

    result, source = analyze_with_gemini(job_title, company, jd_text, cv_text)

    record = JobAnalysisRecord(
        job_title=job_title,
        company=company,
        match_score=result["matchScore"],
        status=result["status"],
        matched_skills_json=json.dumps(result["matchedSkills"]),
        missing_skills_json=json.dumps(result["missingSkills"]),
        summary=result["summary"],
    )
    db.session.add(record)
    db.session.commit()

    payload = record.to_dict()
    payload["source"] = source
    return jsonify({
        "status": "success",
        "data": payload,
    }), 201


@app.route("/api/history", methods=["GET"])
def get_history():
    rows = JobAnalysisRecord.query.order_by(JobAnalysisRecord.created_at.desc()).all()
    return jsonify({"status": "success", "data": [r.to_dict() for r in rows]})


@app.route("/api/optimize-cv", methods=["POST"])
def optimize_cv():
    data = request.get_json(silent=True) or {}
    target_role = (data.get("targetRole") or "").strip() or "Target Role"
    cv_draft = (data.get("cvDraft") or "").strip()

    lines = [ln.strip() for ln in cv_draft.splitlines() if ln.strip()]
    if not lines:
        lines = [
            "Cleaned and analyzed datasets using Python and SQL for weekly reporting.",
            "Built clear summary views and documented findings for project stakeholders.",
        ]

    payload, source = optimize_cv_with_gemini(target_role, lines)
    payload["source"] = source
    return jsonify({
        "status": "success",
        "data": payload,
    })


@app.route("/api/interview/evaluate", methods=["POST"])
def eval_interview():
    data = request.get_json(silent=True) or {}
    role = (data.get("role") or "").strip() or "Data Analyst"
    question = (data.get("question") or "").strip()
    answer = (data.get("answer") or "").strip()
    if not answer:
        return jsonify({
            "status": "error",
            "message": "Please write an answer before submitting.",
        }), 400
    res, src = eval_interview_logic(role, question, answer)
    rec = InterviewSessionRecord(
        role=role,
        question=question,
        answer=answer,
        score=res["score"],
        clarity=res["clarity"],
        technical_depth=res["technicalDepth"],
        feedback=res["feedback"],
        strengths_json=json.dumps(res["strengths"]),
        improvements_json=json.dumps(res["improvements"]),
    )
    db.session.add(rec)
    db.session.commit()
    out = rec.to_dict()
    out["source"] = src
    return jsonify({"status": "success", "data": out}), 201


@app.route("/api/interview/reports", methods=["GET"])
def get_interview_reports():
    rows = InterviewSessionRecord.query.order_by(InterviewSessionRecord.created_at.desc()).all()
    return jsonify({"status": "success", "data": [r.to_dict() for r in rows]})


@app.route("/api/dashboard", methods=["GET"])
def get_dashboard():
    analyses = JobAnalysisRecord.query.order_by(JobAnalysisRecord.created_at.desc()).all()
    interviews = InterviewSessionRecord.query.order_by(InterviewSessionRecord.created_at.asc()).all()

    total_jobs = len(analyses)
    avg_match = round(sum(a.match_score for a in analyses) / total_jobs, 1) if total_jobs else 0.0

    total_interviews = len(interviews)
    avg_interview = (
        round(sum(i.score for i in interviews) / total_interviews, 1)
        if total_interviews
        else 0.0
    )

    trend = [
        {"session": f"Run {idx + 1}", "score": item.score}
        for idx, item in enumerate(interviews[-8:])
    ]

    recent = []
    for a in analyses[:5]:
        recent.append({
            "id": a.id,
            "jobTitle": a.job_title,
            "company": a.company,
            "matchScore": a.match_score,
            "date": a.created_at.strftime("%Y-%m-%d"),
            "status": a.status,
        })

    return jsonify({
        "status": "success",
        "data": {
            "stats": {
                "totalJobsAnalyzed": total_jobs,
                "averageMatchScore": avg_match,
                "interviewsCompleted": total_interviews,
                "averageInterviewScore": avg_interview,
            },
            "skillImprovementTrend": trend,
            "recentAnalyses": recent,
        },
    })


if __name__ == "__main__":
    app.run(debug=True)