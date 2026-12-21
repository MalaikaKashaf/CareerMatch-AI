# CareerMatch AI

Full-stack career assistant built with **Flask + SQLAlchemy (SQLite) + Gemini API** on the backend and **React + Vite + Tailwind CSS + Recharts** on the frontend.

## Features
- **Overview Dashboard (`/`)** — Live KPI cards, interview score trend chart, and recent job analyses.
- **New Job Analysis (`/analyze`)** — Compares a job description with a CV/resume, computes match score, matched/missing skills, and saves to SQLite.
- **CV Optimizer (`/cv-optimizer`)** — Rewrites CV bullets tailored to a target role.
- **Mock Interview (`/interview`)** — Practice role-specific interview questions with clarity, technical depth, and overall feedback saved to SQLite.
- **Interview Reports (`/report`)** — Review past mock interview evaluations, strengths, and areas to improve.
- **Application History (`/history`)** — Filterable list of saved job analyses.
- **Settings (`/settings`)** — Backend API health check and workspace preferences.