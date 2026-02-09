import { useEffect, useState } from "react";
import axios from "axios";

type Employee = {
  id: number;
  employee_id: string;
  full_name: string;
  email: string;
  department: string;
};

type PerformanceReview = {
  id: number;
  employee_id: string;
  period: string;
  rating: number;
  notes?: string | null;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export function Performance() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [performance, setPerformance] = useState<PerformanceReview[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [performanceForm, setPerformanceForm] = useState({
    employee_id: "",
    period: "",
    rating: "3",
    notes: "",
  });

  const fetchEmployees = async () => {
    try {
      const res = await axios.get<Employee[]>(`${API_BASE_URL}/employees`);
      setEmployees(res.data);
    } catch (err) {
      console.error("Failed to load employees", err);
    }
  };

  const fetchPerformance = async () => {
    try {
      const res = await axios.get<PerformanceReview[]>(
        `${API_BASE_URL}/performance`
      );
      setPerformance(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load performance reviews");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchPerformance();
  }, []);

  const handleCreatePerformance = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${API_BASE_URL}/performance`, {
        ...performanceForm,
        rating: Number(performanceForm.rating),
      });
      setPerformanceForm({
        employee_id: "",
        period: "",
        rating: "3",
        notes: "",
      });
      setSuccess("Performance review created successfully!");
      setTimeout(() => setSuccess(null), 3000);
      fetchPerformance();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create performance review");
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return "text-emerald-400";
    if (rating >= 3.5) return "text-blue-400";
    if (rating >= 2.5) return "text-yellow-400";
    return "text-red-400";
  };

  const getRatingLabel = (rating: number) => {
    switch (rating) {
      case 1:
        return "Needs Improvement";
      case 2:
        return "Below Expectations";
      case 3:
        return "Meets Expectations";
      case 4:
        return "Exceeds Expectations";
      case 5:
        return "Outstanding";
      default:
        return "Not Rated";
    }
  };

  const avgRating =
    performance.length > 0
      ? (
          performance.reduce((sum, p) => sum + p.rating, 0) / performance.length
        ).toFixed(2)
      : 0;

  const topPerformers = performance
    .filter((p) => p.rating >= 4)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Performance Management</h1>
        <p className="text-slate-400 mt-2">Create and track employee performance reviews</p>
      </div>

      {/* Notifications */}
      {error && (
        <div className="rounded-lg border border-red-600/50 bg-red-600/10 px-4 py-3 text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-600/50 bg-emerald-600/10 px-4 py-3 text-emerald-300">
          {success}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Total Reviews
          </p>
          <p className="mt-3 text-3xl font-bold text-blue-400">{performance.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Average Rating
          </p>
          <p className={`mt-3 text-3xl font-bold ${getRatingColor(Number(avgRating))}`}>
            {avgRating}/5
          </p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Top Performers
          </p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">{topPerformers.length}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Create Review Form */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">Create Review</h2>
          <form onSubmit={handleCreatePerformance} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                Select Employee
              </label>
              <select
                required
                value={performanceForm.employee_id}
                onChange={(e) =>
                  setPerformanceForm((f) => ({
                    ...f,
                    employee_id: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="">Choose an employee...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.employee_id}>
                    {emp.full_name} ({emp.employee_id})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                Period (e.g., 2024 Q1)
              </label>
              <input
                required
                value={performanceForm.period}
                onChange={(e) =>
                  setPerformanceForm((f) => ({ ...f, period: e.target.value }))
                }
                placeholder="e.g., 2024 Q1"
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Rating</label>
              <select
                value={performanceForm.rating}
                onChange={(e) =>
                  setPerformanceForm((f) => ({ ...f, rating: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="1">1 - Needs Improvement</option>
                <option value="2">2 - Below Expectations</option>
                <option value="3">3 - Meets Expectations</option>
                <option value="4">4 - Exceeds Expectations</option>
                <option value="5">5 - Outstanding</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Notes</label>
              <textarea
                value={performanceForm.notes}
                onChange={(e) =>
                  setPerformanceForm((f) => ({ ...f, notes: e.target.value }))
                }
                rows={3}
                placeholder="Add feedback and observations..."
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              Save Review
            </button>
          </form>
        </div>

        {/* Performance Reviews */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">
            All Reviews ({performance.length})
          </h2>
          {performance.length === 0 ? (
            <p className="text-slate-400">No performance reviews yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Employee</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Period</th>
                    <th className="px-4 py-3 text-center font-medium text-slate-300">Rating</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {performance.map((rev) => {
                    const employee = employees.find(
                      (e) => e.employee_id === rev.employee_id
                    );
                    return (
                      <tr key={rev.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="px-4 py-3 text-slate-100">
                          <div className="font-medium">{employee?.full_name}</div>
                          <div className="text-xs text-slate-400">{rev.employee_id}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-100">{rev.period}</td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex flex-col items-center">
                            <span
                              className={`text-lg font-bold ${getRatingColor(rev.rating)}`}
                            >
                              {rev.rating}/5
                            </span>
                            <span className="text-xs text-slate-400 mt-1">
                              {getRatingLabel(rev.rating)}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-400 text-xs">
                          {rev.notes || "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Top Performers */}
      {topPerformers.length > 0 && (
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">
            Top Performers ⭐
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {topPerformers.map((rev, index) => {
              const employee = employees.find(
                (e) => e.employee_id === rev.employee_id
              );
              return (
                <div
                  key={rev.id}
                  className="rounded-lg border border-slate-700 bg-slate-700/20 p-4"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">
                      {index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉"}
                    </span>
                    <span className="text-2xl font-bold text-emerald-400">
                      {rev.rating}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-100 truncate">
                    {employee?.full_name}
                  </p>
                  <p className="text-xs text-slate-400">{rev.period}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
