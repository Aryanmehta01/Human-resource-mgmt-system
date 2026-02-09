import { useEffect, useState } from "react";
import axios from "axios";

type Employee = {
  id: number;
  employee_id: string;
  full_name: string;
  email: string;
  department: string;
};

type LeaveRequest = {
  id: number;
  employee_id: string;
  start_date: string;
  end_date: string;
  type: string;
  reason?: string | null;
  status: "Pending" | "Approved" | "Rejected";
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export function Leaves() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [leaveForm, setLeaveForm] = useState({
    employee_id: "",
    start_date: "",
    end_date: "",
    type: "",
    reason: "",
  });

  const fetchEmployees = async () => {
    try {
      const res = await axios.get<Employee[]>(`${API_BASE_URL}/employees`);
      setEmployees(res.data);
    } catch (err) {
      console.error("Failed to load employees", err);
    }
  };

  const fetchLeaves = async () => {
    try {
      const res = await axios.get<LeaveRequest[]>(`${API_BASE_URL}/leave`);
      setLeaves(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load leave requests");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchLeaves();
  }, []);

  const handleCreateLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${API_BASE_URL}/leave`, leaveForm);
      setLeaveForm({
        employee_id: "",
        start_date: "",
        end_date: "",
        type: "",
        reason: "",
      });
      setSuccess("Leave request created successfully!");
      setTimeout(() => setSuccess(null), 3000);
      fetchLeaves();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create leave request");
    }
  };

  const updateLeaveStatus = async (id: number, status: LeaveRequest["status"]) => {
    setError(null);
    try {
      await axios.patch(`${API_BASE_URL}/leave/${id}/status`, { status });
      setSuccess(`Leave request ${status.toLowerCase()}!`);
      setTimeout(() => setSuccess(null), 3000);
      fetchLeaves();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update leave status");
    }
  };

  const getStatusColor = (status: LeaveRequest["status"]) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-500/20 text-emerald-300";
      case "Rejected":
        return "bg-red-500/20 text-red-300";
      default:
        return "bg-yellow-500/20 text-yellow-300";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Leave Management</h1>
        <p className="text-slate-400 mt-2">Create and manage employee leave requests</p>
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

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Create Leave Form */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">Create Leave Request</h2>
          <form onSubmit={handleCreateLeave} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                Select Employee
              </label>
              <select
                required
                value={leaveForm.employee_id}
                onChange={(e) =>
                  setLeaveForm((f) => ({ ...f, employee_id: e.target.value }))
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
              <label className="text-sm font-medium text-slate-300">Leave Type</label>
              <input
                required
                value={leaveForm.type}
                onChange={(e) =>
                  setLeaveForm((f) => ({ ...f, type: e.target.value }))
                }
                placeholder="e.g., Annual, Sick, Casual"
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Start Date</label>
              <input
                type="date"
                required
                value={leaveForm.start_date}
                onChange={(e) =>
                  setLeaveForm((f) => ({ ...f, start_date: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">End Date</label>
              <input
                type="date"
                required
                value={leaveForm.end_date}
                onChange={(e) =>
                  setLeaveForm((f) => ({ ...f, end_date: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Reason (optional)</label>
              <textarea
                value={leaveForm.reason}
                onChange={(e) =>
                  setLeaveForm((f) => ({ ...f, reason: e.target.value }))
                }
                rows={3}
                placeholder="Add any additional notes..."
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              Create Request
            </button>
          </form>
        </div>

        {/* Leave Requests List */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">
            All Leave Requests ({leaves.length})
          </h2>
          {leaves.length === 0 ? (
            <p className="text-slate-400">No leave requests yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Employee</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Dates</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Type</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Status</th>
                    <th className="px-4 py-3 text-right font-medium text-slate-300">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {leaves.map((leave) => {
                    const employee = employees.find(
                      (e) => e.employee_id === leave.employee_id
                    );
                    const startDate = new Date(leave.start_date);
                    const endDate = new Date(leave.end_date);
                    const days = Math.ceil(
                      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
                    ) + 1;

                    return (
                      <tr key={leave.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="px-4 py-3 text-slate-100">
                          <div className="font-medium">{employee?.full_name}</div>
                          <div className="text-xs text-slate-400">{leave.employee_id}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-100">
                          <div className="text-sm">
                            {startDate.toLocaleDateString()} → {endDate.toLocaleDateString()}
                          </div>
                          <div className="text-xs text-slate-400">{days} days</div>
                        </td>
                        <td className="px-4 py-3 text-slate-100">{leave.type}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                              leave.status
                            )}`}
                          >
                            {leave.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          {leave.status === "Pending" && (
                            <>
                              <button
                                onClick={() => updateLeaveStatus(leave.id, "Approved")}
                                className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => updateLeaveStatus(leave.id, "Rejected")}
                                className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}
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
    </div>
  );
}
