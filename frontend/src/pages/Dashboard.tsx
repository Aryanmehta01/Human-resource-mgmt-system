import { useEffect, useState } from "react";
import axios from "axios";

type Employee = {
  id: number;
  employee_id: string;
  full_name: string;
  email: string;
  department: string;
};

type Attendance = {
  id: number;
  employee_id: string;
  date: string;
  status: "Present" | "Absent";
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export function Dashboard() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [allAttendance, setAllAttendance] = useState<Attendance[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, attRes] = await Promise.all([
          axios.get<Employee[]>(`${API_BASE_URL}/employees`),
          axios.get<Attendance[]>(`${API_BASE_URL}/attendance`),
        ]);
        setEmployees(empRes.data);
        setAllAttendance(attRes.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      }
    };
    fetchData();
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const totalEmployees = employees.length;
  const totalRecords = allAttendance.length;
  const todayPresentCount = allAttendance.filter(
    (a) => a.date.slice(0, 10) === today && a.status === "Present"
  ).length;
  const attendanceRate =
    totalRecords === 0
      ? 0
      : Math.round(
          (allAttendance.filter((a) => a.status === "Present").length /
            totalRecords) *
            100
        );

  const StatCard = ({
    title,
    value,
    description,
    valueColor = "text-blue-400",
  }: {
    title: string;
    value: string | number;
    description: string;
    valueColor?: string;
  }) => (
    <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg hover:shadow-xl transition-shadow">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {title}
      </p>
      <p className={`mt-3 text-4xl font-bold ${valueColor}`}>{value}</p>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Dashboard</h1>
        <p className="text-slate-400 mt-2">Overview of your HR management system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={totalEmployees}
          description="Active employees in your system"
          valueColor="text-blue-400"
        />
        <StatCard
          title="Attendance Records"
          value={totalRecords}
          description="Historical attendance logs"
          valueColor="text-emerald-400"
        />
        <StatCard
          title="Present Today"
          value={todayPresentCount}
          description="Employees marked present today"
          valueColor="text-emerald-400"
        />
        <StatCard
          title="Attendance Rate"
          value={`${attendanceRate}%`}
          description="Overall presence percentage"
          valueColor="text-sky-400"
        />
      </div>

      {/* Quick Info */}
      <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-100 mb-4">Quick Stats</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2 pb-4 border-b border-slate-700 md:border-b-0 md:border-r">
            <p className="text-sm text-slate-400">System Status</p>
            <p className="flex items-center gap-2 text-slate-100">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              Live & Active
            </p>
          </div>
          <div className="space-y-2 pb-4 border-b border-slate-700 md:border-b-0 md:border-r">
            <p className="text-sm text-slate-400">Last Updated</p>
            <p className="text-slate-100">
              {new Date().toLocaleTimeString()}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-slate-400">Current Date</p>
            <p className="text-slate-100">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-100 mb-4">
          Helpful Links
        </h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <a
            href="/employees"
            className="flex items-center gap-3 rounded-lg bg-blue-600/20 px-4 py-3 text-blue-300 hover:bg-blue-600/30 transition-colors"
          >
            <span className="text-xl">👥</span>
            <span className="text-sm font-medium">Manage Employees</span>
          </a>
          <a
            href="/attendance"
            className="flex items-center gap-3 rounded-lg bg-emerald-600/20 px-4 py-3 text-emerald-300 hover:bg-emerald-600/30 transition-colors"
          >
            <span className="text-xl">📋</span>
            <span className="text-sm font-medium">Mark Attendance</span>
          </a>
          <a
            href="/leaves"
            className="flex items-center gap-3 rounded-lg bg-yellow-600/20 px-4 py-3 text-yellow-300 hover:bg-yellow-600/30 transition-colors"
          >
            <span className="text-xl">🏖️</span>
            <span className="text-sm font-medium">Leave Requests</span>
          </a>
          <a
            href="/payroll"
            className="flex items-center gap-3 rounded-lg bg-purple-600/20 px-4 py-3 text-purple-300 hover:bg-purple-600/30 transition-colors"
          >
            <span className="text-xl">💰</span>
            <span className="text-sm font-medium">Payroll</span>
          </a>
          <a
            href="/recruitment"
            className="flex items-center gap-3 rounded-lg bg-pink-600/20 px-4 py-3 text-pink-300 hover:bg-pink-600/30 transition-colors"
          >
            <span className="text-xl">🎯</span>
            <span className="text-sm font-medium">Recruitment</span>
          </a>
          <a
            href="/performance"
            className="flex items-center gap-3 rounded-lg bg-orange-600/20 px-4 py-3 text-orange-300 hover:bg-orange-600/30 transition-colors"
          >
            <span className="text-xl">⭐</span>
            <span className="text-sm font-medium">Performance</span>
          </a>
        </div>
      </div>
    </div>
  );
}
