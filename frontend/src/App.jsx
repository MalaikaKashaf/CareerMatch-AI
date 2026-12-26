import React, { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import JobAnalysis from "./pages/JobAnalysis";
import CvOptimizer from "./pages/CvOptimizer";
import MockInterview from "./pages/MockInterview";
import InterviewReports from "./pages/InterviewReports";
import ApplicationHistory from "./pages/ApplicationHistory";
import Settings from "./pages/Settings";
import { checkBackendHealth } from "./services/api";

const ROUTE_TITLES = {
  "/": "Overview",
  "/analyze": "New Job Analysis",
  "/cv-optimizer": "CV Optimizer",
  "/interview": "Mock Interview",
  "/report": "Interview Reports",
  "/history": "Application History",
  "/settings": "Settings",
};

function PlaceholderPage({ name }) {
  return (
    <div className="rounded-[12px] border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-base font-semibold text-slate-900">{name}</h2>
      <p className="mt-1 text-sm text-slate-500">
        Dedicated module view will be built step by step after layout verification.
      </p>
    </div>
  );
}

function Shell() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
    let active = true;
    checkBackendHealth()
      .then(() => {
        if (active) setBackendStatus("online");
      })
      .catch(() => {
        if (active) setBackendStatus("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  const title = ROUTE_TITLES[location.pathname] || "Overview";

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          title={title}
          backendStatus={backendStatus}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analyze" element={<JobAnalysis />} />
            <Route path="/cv-optimizer" element={<CvOptimizer />} />
            <Route path="/interview" element={<MockInterview />} />
            <Route path="/report" element={<InterviewReports />} />
            <Route path="/history" element={<ApplicationHistory />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
