import { useEffect, useState } from "react";
import axios from "axios";

type Employee = {
  id: number;
  employee_id: string;
  full_name: string;
  email: string;
  department: string;
};

type PayrollRecord = {
  id: number;
  employee_id: string;
  period: string;
  base_salary: number;
  bonus: number;
  deductions: number;
  net_pay: number;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export function Payroll() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [payrollForm, setPayrollForm] = useState({
    employee_id: "",
    period: "",
    base_salary: "",
    bonus: "",
    deductions: "",
  });

  const fetchEmployees = async () => {
    try {
      const res = await axios.get<Employee[]>(`${API_BASE_URL}/employees`);
      setEmployees(res.data);
    } catch (err) {
      console.error("Failed to load employees", err);
    }
  };

  const fetchPayroll = async () => {
    try {
      const res = await axios.get<PayrollRecord[]>(`${API_BASE_URL}/payroll`);
      setPayroll(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load payroll records");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchPayroll();
  }, []);

  const handleCreatePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${API_BASE_URL}/payroll`, {
        employee_id: payrollForm.employee_id,
        period: payrollForm.period,
        base_salary: Number(payrollForm.base_salary || 0),
        bonus: Number(payrollForm.bonus || 0),
        deductions: Number(payrollForm.deductions || 0),
      });
      setPayrollForm({
        employee_id: "",
        period: "",
        base_salary: "",
        bonus: "",
        deductions: "",
      });
      setSuccess("Payroll record created successfully!");
      setTimeout(() => setSuccess(null), 3000);
      fetchPayroll();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create payroll record");
    }
  };

  const totalBaseSalary = payroll.reduce((sum, p) => sum + p.base_salary, 0);
  const totalBonus = payroll.reduce((sum, p) => sum + p.bonus, 0);
  const totalDeductions = payroll.reduce((sum, p) => sum + p.deductions, 0);
  const totalNetPay = payroll.reduce((sum, p) => sum + p.net_pay, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Payroll Management</h1>
        <p className="text-slate-400 mt-2">Create and manage employee payroll records</p>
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Total Base Salary
          </p>
          <p className="mt-3 text-3xl font-bold text-blue-400">
            ₹{totalBaseSalary.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Total Bonus
          </p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            ₹{totalBonus.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Total Deductions
          </p>
          <p className="mt-3 text-3xl font-bold text-red-400">
            ₹{totalDeductions.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Total Net Pay
          </p>
          <p className="mt-3 text-3xl font-bold text-sky-400">
            ₹{totalNetPay.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Create Payroll Form */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">Create Payroll Record</h2>
          <form onSubmit={handleCreatePayroll} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">
                Select Employee
              </label>
              <select
                required
                value={payrollForm.employee_id}
                onChange={(e) =>
                  setPayrollForm((f) => ({ ...f, employee_id: e.target.value }))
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
              <label className="text-sm font-medium text-slate-300">Period (Month)</label>
              <input
                type="month"
                required
                value={payrollForm.period}
                onChange={(e) =>
                  setPayrollForm((f) => ({ ...f, period: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Base Salary</label>
              <input
                type="number"
                min="0"
                required
                value={payrollForm.base_salary}
                onChange={(e) =>
                  setPayrollForm((f) => ({ ...f, base_salary: e.target.value }))
                }
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Bonus</label>
              <input
                type="number"
                min="0"
                value={payrollForm.bonus}
                onChange={(e) =>
                  setPayrollForm((f) => ({ ...f, bonus: e.target.value }))
                }
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Deductions</label>
              <input
                type="number"
                min="0"
                value={payrollForm.deductions}
                onChange={(e) =>
                  setPayrollForm((f) => ({ ...f, deductions: e.target.value }))
                }
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 px-6 py-2.5 font-medium text-white hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              Create Record
            </button>
          </form>
        </div>

        {/* Payroll History */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">
            Payroll History ({payroll.length})
          </h2>
          {payroll.length === 0 ? (
            <p className="text-slate-400">No payroll records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Employee</th>
                    <th className="px-4 py-3 text-left font-medium text-slate-300">Period</th>
                    <th className="px-4 py-3 text-right font-medium text-slate-300">Base</th>
                    <th className="px-4 py-3 text-right font-medium text-slate-300">Bonus</th>
                    <th className="px-4 py-3 text-right font-medium text-slate-300">Deductions</th>
                    <th className="px-4 py-3 text-right font-medium text-slate-300">Net Pay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {payroll.map((p) => {
                    const employee = employees.find(
                      (e) => e.employee_id === p.employee_id
                    );
                    return (
                      <tr key={p.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="px-4 py-3 text-slate-100">
                          <div className="font-medium">{employee?.full_name}</div>
                          <div className="text-xs text-slate-400">{p.employee_id}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-100">{p.period}</td>
                        <td className="px-4 py-3 text-right text-blue-400">
                          ₹{p.base_salary.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right text-emerald-400">
                          ₹{p.bonus.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right text-red-400">
                          ₹{p.deductions.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-sky-400">
                          ₹{p.net_pay.toLocaleString()}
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
