import { useEffect, useState } from "react";
import axios from "axios";

type Employee = {
  id: number;
  employee_id: string;
  full_name: string;
  email: string;
  department: string;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    employee_id: "",
    full_name: "",
    email: "",
    department: "",
  });

  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    setError(null);
    try {
      const res = await axios.get<Employee[]>(`${API_BASE_URL}/employees`);
      setEmployees(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load employees");
    } finally {
      setLoadingEmployees(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${API_BASE_URL}/employees`, form);
      setForm({ employee_id: "", full_name: "", email: "", department: "" });
      setSuccess("Employee created successfully!");
      setTimeout(() => setSuccess(null), 3000);
      fetchEmployees();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create employee");
    }
  };

  const handleDeleteEmployee = async (employeeId: string) => {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    setError(null);
    try {
      await axios.delete(`${API_BASE_URL}/employees/${employeeId}`);
      setSuccess("Employee deleted successfully!");
      setTimeout(() => setSuccess(null), 3000);
      setEmployees((prev) => prev.filter((e) => e.employee_id !== employeeId));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to delete employee");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Employee Management</h1>
        <p className="text-slate-400 mt-2">Add and manage your employees</p>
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

      {/* Add Employee Form */}
      <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-100 mb-4">Add New Employee</h2>
        <form
          onSubmit={handleCreateEmployee}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">
              Employee ID
            </label>
            <input
              required
              value={form.employee_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, employee_id: e.target.value }))
              }
              placeholder="e.g., EMP001"
              className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">
              Full Name
            </label>
            <input
              required
              value={form.full_name}
              onChange={(e) =>
                setForm((f) => ({ ...f, full_name: e.target.value }))
              }
              placeholder="e.g., John Doe"
              className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">
              Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, email: e.target.value }))
              }
              placeholder="e.g., john@company.com"
              className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">
              Department
            </label>
            <input
              required
              value={form.department}
              onChange={(e) =>
                setForm((f) => ({ ...f, department: e.target.value }))
              }
              placeholder="e.g., Engineering"
              className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              Create Employee
            </button>
          </div>
        </form>
      </div>

      {/* Employees List */}
      <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">
            Employees ({employees.length})
          </h2>
          <button
            onClick={fetchEmployees}
            className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
          >
            ↻ Refresh
          </button>
        </div>
        {loadingEmployees ? (
          <p className="text-slate-400">Loading employees…</p>
        ) : employees.length === 0 ? (
          <p className="text-slate-400">No employees yet. Add your first employee above.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="px-4 py-3 text-left font-medium text-slate-300">ID</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-300">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-300">Email</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-300">Department</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-blue-400">
                      {emp.employee_id}
                    </td>
                    <td className="px-4 py-3 text-slate-100">{emp.full_name}</td>
                    <td className="px-4 py-3 text-slate-400">{emp.email}</td>
                    <td className="px-4 py-3 text-slate-100">{emp.department}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteEmployee(emp.employee_id)}
                        className="text-xs font-medium text-red-400 hover:text-red-300 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
