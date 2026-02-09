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

export function Attendance() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState({
    employee_id: "",
    date: "",
    status: "Present" as "Present" | "Absent",
  });
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [allAttendance, setAllAttendance] = useState<Attendance[]>([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [attendanceFilters, setAttendanceFilters] = useState({
    from: "",
    to: "",
  });

  const fetchEmployees = async () => {
    try {
      const res = await axios.get<Employee[]>(`${API_BASE_URL}/employees`);
      setEmployees(res.data);
    } catch (err) {
      console.error("Failed to load employees", err);
    }
  };

  const fetchAllAttendance = async () => {
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (attendanceFilters.from) params.date_from = attendanceFilters.from;
      if (attendanceFilters.to) params.date_to = attendanceFilters.to;
      const res = await axios.get<Attendance[]>(`${API_BASE_URL}/attendance`, {
        params,
      });
      setAllAttendance(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load attendance overview");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchAllAttendance();
  }, []);

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${API_BASE_URL}/attendance`, {
        ...attendance,
        date: attendance.date || new Date().toISOString().slice(0, 10),
      });
      if (attendance.employee_id) {
        await loadAttendance(attendance.employee_id);
      }
      setSuccess("Attendance marked successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to mark attendance");
    }
  };

  const loadAttendance = async (employeeId: string) => {
    setLoadingAttendance(true);
    setError(null);
    try {
      const res = await axios.get<Attendance[]>(
        `${API_BASE_URL}/attendance/${employeeId}`
      );
      setAttendanceRecords(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load attendance");
      setAttendanceRecords([]);
    } finally {
      setLoadingAttendance(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Attendance Management</h1>
        <p className="text-slate-400 mt-2">Mark and track employee attendance</p>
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

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Mark Attendance Form */}
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">Mark Attendance</h2>
          <form
            onSubmit={handleMarkAttendance}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="sm:col-span-2 space-y-2">
              <label className="text-sm font-medium text-slate-300">
                Select Employee
              </label>
              <select
                required
                value={attendance.employee_id}
                onChange={(e) => {
                  const value = e.target.value;
                  setAttendance((a) => ({ ...a, employee_id: value }));
                  if (value) {
                    loadAttendance(value);
                  } else {
                    setAttendanceRecords([]);
                  }
                }}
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
              <label className="text-sm font-medium text-slate-300">Date</label>
              <input
                type="date"
                value={attendance.date}
                onChange={(e) =>
                  setAttendance((a) => ({ ...a, date: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Status</label>
              <select
                value={attendance.status}
                onChange={(e) =>
                  setAttendance((a) => ({
                    ...a,
                    status: e.target.value as "Present" | "Absent",
                  }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="Present">Present ✓</option>
                <option value="Absent">Absent ✗</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 px-6 py-2.5 font-medium text-white hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                Mark Attendance
              </button>
            </div>
          </form>

          {/* Employee Attendance Records */}
          <div className="mt-6 pt-6 border-t border-slate-700">
            <h3 className="text-base font-semibold text-slate-100 mb-4">
              {attendance.employee_id ? "Employee History" : "Select an employee"}
            </h3>
            {loadingAttendance ? (
              <p className="text-slate-400">Loading records…</p>
            ) : !attendance.employee_id ? (
              <p className="text-slate-400">
                Choose an employee above to view their attendance history.
              </p>
            ) : attendanceRecords.length === 0 ? (
              <p className="text-slate-400">
                No attendance records yet for this employee.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="px-4 py-3 text-left font-medium text-slate-300">Date</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-300">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {attendanceRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="px-4 py-3 text-slate-100">
                          {new Date(rec.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                              rec.status === "Present"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-red-500/20 text-red-300"
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">
            Attendance Overview
          </h2>
          <form
            className="mb-6 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              fetchAllAttendance();
            }}
          >
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">From</label>
              <input
                type="date"
                value={attendanceFilters.from}
                onChange={(e) =>
                  setAttendanceFilters((f) => ({ ...f, from: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">To</label>
              <input
                type="date"
                value={attendanceFilters.to}
                onChange={(e) =>
                  setAttendanceFilters((f) => ({ ...f, to: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                Apply Filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setAttendanceFilters({ from: "", to: "" });
                  fetchAllAttendance();
                }}
                className="flex-1 rounded-lg bg-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-600 transition-colors"
              >
                Clear
              </button>
            </div>
          </form>

          {allAttendance.length === 0 ? (
            <p className="text-slate-400">No attendance records found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Employee</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {allAttendance.slice(0, 20).map((rec) => {
                    const employee = employees.find(
                      (e) => e.employee_id === rec.employee_id
                    );
                    return (
                      <tr key={rec.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="px-4 py-3 text-slate-100">
                          {new Date(rec.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-slate-100">
                          {employee
                            ? `${employee.full_name} (${employee.employee_id})`
                            : rec.employee_id}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                              rec.status === "Present"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-red-500/20 text-red-300"
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {allAttendance.length > 20 && (
                <p className="mt-4 text-center text-sm text-slate-400">
                  Showing 20 of {allAttendance.length} records
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
