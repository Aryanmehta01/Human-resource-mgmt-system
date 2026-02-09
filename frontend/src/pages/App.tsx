import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { Dashboard } from "./Dashboard";
import { Employees } from "./Employees";
import { Attendance } from "./Attendance";
import { Leaves } from "./Leaves";
import { Payroll } from "./Payroll";
import { Recruitment } from "./Recruitment";
import { Performance } from "./Performance";

export function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <Router>
      <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-x-hidden">
        {/* Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen((s) => !s)}
          collapsed={isSidebarCollapsed}
          onCollapseToggle={() => setIsSidebarCollapsed((c) => !c)}
        />

        {/* Mobile overlay when sidebar is open */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden
          />
        )}

        {/* Main Content */}
        <main className={`flex-1 transition-all ${isSidebarOpen ? (isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64') : 'md:ml-0'}`}>
          {/* Header */}
          <header className="border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-900 shadow-lg">
            <div className={`flex w-full max-w-full items-center justify-between py-5 ${isSidebarOpen ? 'pl-0 sm:pl-4 lg:pl-6 pr-4' : 'px-4 sm:px-6 lg:px-8'}`}>
              <div className="flex items-center gap-4">
                {/* Desktop collapse button */}
                <button
                  onClick={() => setIsSidebarCollapsed((c) => !c)}
                  className="mr-2 hidden h-8 w-8 items-center justify-center rounded-md bg-slate-800/30 text-slate-200 hover:bg-slate-700/40 md:inline-flex"
                  aria-label="Collapse sidebar"
                >
                  <svg className={`h-4 w-4 transform transition-transform ${isSidebarCollapsed ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {/* mobile header hamburger removed (floating toggle used instead) */}

                <div>
                  <h1 className="text-2xl font-bold text-blue-400">
                    Human Resource Management System
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Professional HR management solution
                  </p>
                </div>
              </div>
              <div className="hidden items-center gap-4 text-xs text-slate-400 sm:flex">
                <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-300">
                  Live
                </span>
                <span>
                  {new Date().toLocaleDateString(undefined, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <div className={`w-full max-w-full py-8 transition-all ${isSidebarOpen ? 'pl-0 sm:pl-4 lg:pl-6 pr-4' : 'px-4 sm:px-6 lg:px-8'}`}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/leaves" element={<Leaves />} />
              <Route path="/payroll" element={<Payroll />} />
              <Route path="/recruitment" element={<Recruitment />} />
              <Route path="/performance" element={<Performance />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}


