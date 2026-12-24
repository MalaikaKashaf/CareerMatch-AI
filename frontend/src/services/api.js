import axios from "axios";

const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://malaiqakashaf.pythonanywhere.com";
const API_BASE_URL = `${RAW_BASE_URL.replace(/\/+$/, "")}/api`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 25000,
});

export async function checkBackendHealth() {
  const response = await apiClient.get("/history");
  return response.data;
}

export async function analyzeJobMatch(payload) {
  const response = await apiClient.post("/analyze", payload);
  return response.data;
}

export async function fetchAnalysisHistory() {
  const response = await apiClient.get("/history");
  return response.data;
}

export async function optimizeCvBullets(payload) {
  const response = await apiClient.post("/optimize-cv", payload);
  return response.data;
}

export async function evaluateInterviewAnswer(payload) {
  const response = await apiClient.post("/interview/evaluate", payload);
  return response.data;
}

export async function fetchInterviewReports() {
  const response = await apiClient.get("/interview/reports");
  return response.data;
}

export async function fetchDashboardData() {
  const response = await apiClient.get("/dashboard");
  return response.data;
}

export const MOCK_DASHBOARD_DATA = {
  stats: {
    totalJobsAnalyzed: 8,
    averageMatchScore: 78.5,
    interviewsCompleted: 4,
    averageInterviewScore: 81.0,
  },
  skillImprovementTrend: [
    { session: "Run 1", score: 62 },
    { session: "Run 2", score: 69 },
    { session: "Run 3", score: 75 },
    { session: "Run 4", score: 81 },
  ],
  skillGapBreakdown: [
    { skill: "Python & SQL", match: 92 },
    { skill: "Power BI / BI", match: 85 },
    { skill: "Data Cleaning", match: 80 },
    { skill: "Tableau", match: 45 },
    { skill: "Cloud / Docker", match: 50 },
  ],
  recentAnalyses: [
    {
      id: 1,
      jobTitle: "Data Analyst Intern",
      company: "Northstar Analytics",
      matchScore: 82.5,
      interviewScore: 84,
      date: "2026-12-18",
      status: "Strong Match",
    },
    {
      id: 2,
      jobTitle: "Junior BI & Reporting Analyst",
      company: "Meridian Retail Group",
      matchScore: 74.0,
      interviewScore: 78,
      date: "2026-12-15",
      status: "Moderate Gap",
    },
  ],
};