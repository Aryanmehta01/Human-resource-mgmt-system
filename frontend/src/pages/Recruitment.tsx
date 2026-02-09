import { useEffect, useState } from "react";
import axios from "axios";

type JobOpening = {
  id: number;
  title: string;
  department: string;
  status: "Open" | "Closed";
};

type Candidate = {
  id: number;
  full_name: string;
  email: string;
  job_id: number;
  status: "Applied" | "Interviewing" | "Offered" | "Hired" | "Rejected";
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export function Recruitment() {
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [jobForm, setJobForm] = useState({
    title: "",
    department: "",
  });
  const [candidateForm, setCandidateForm] = useState({
    full_name: "",
    email: "",
    job_id: "",
  });

  const fetchJobs = async () => {
    try {
      const res = await axios.get<JobOpening[]>(`${API_BASE_URL}/jobs`);
      setJobs(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load job openings");
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await axios.get<Candidate[]>(`${API_BASE_URL}/candidates`);
      setCandidates(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load candidates");
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchCandidates();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${API_BASE_URL}/jobs`, jobForm);
      setJobForm({ title: "", department: "" });
      setSuccess("Job opening created successfully!");
      setTimeout(() => setSuccess(null), 3000);
      fetchJobs();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create job opening");
    }
  };

  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${API_BASE_URL}/candidates`, {
        ...candidateForm,
        job_id: Number(candidateForm.job_id),
      });
      setCandidateForm({ full_name: "", email: "", job_id: "" });
      setSuccess("Candidate added successfully!");
      setTimeout(() => setSuccess(null), 3000);
      fetchCandidates();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create candidate");
    }
  };

  const updateCandidateStatus = async (
    id: number,
    status: Candidate["status"]
  ) => {
    setError(null);
    try {
      await axios.patch(`${API_BASE_URL}/candidates/${id}/status`, { status });
      setSuccess(`Candidate status updated to ${status}!`);
      setTimeout(() => setSuccess(null), 3000);
      fetchCandidates();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update candidate status");
    }
  };

  const getStatusColor = (status: Candidate["status"]) => {
    switch (status) {
      case "Hired":
        return "bg-emerald-500/20 text-emerald-300";
      case "Rejected":
        return "bg-red-500/20 text-red-300";
      case "Interviewing":
        return "bg-blue-500/20 text-blue-300";
      case "Offered":
        return "bg-purple-500/20 text-purple-300";
      default:
        return "bg-yellow-500/20 text-yellow-300";
    }
  };

  const openJobs = jobs.filter((j) => j.status === "Open").length;
  const hiredCandidates = candidates.filter((c) => c.status === "Hired").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Recruitment Management</h1>
        <p className="text-slate-400 mt-2">Manage job openings and track candidates</p>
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
            Total Job Openings
          </p>
          <p className="mt-3 text-3xl font-bold text-blue-400">{jobs.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Open Positions
          </p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">{openJobs}</p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Total Candidates
          </p>
          <p className="mt-3 text-3xl font-bold text-purple-400">{candidates.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Hired
          </p>
          <p className="mt-3 text-3xl font-bold text-sky-400">{hiredCandidates}</p>
        </div>
      </div>

      {/* Forms and Lists */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Job Openings Section */}
        <div className="space-y-6">
          {/* Create Job Form */}
          <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-slate-100 mb-4">Create Job Opening</h2>
            <form onSubmit={handleCreateJob} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Job Title</label>
                <input
                  required
                  value={jobForm.title}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="e.g., Senior Developer"
                  className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Department</label>
                <input
                  required
                  value={jobForm.department}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, department: e.target.value }))
                  }
                  placeholder="e.g., Engineering"
                  className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                Create Job Opening
              </button>
            </form>
          </div>

          {/* Job Openings List */}
          <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-slate-100 mb-4">
              Job Openings ({jobs.length})
            </h2>
            {jobs.length === 0 ? (
              <p className="text-slate-400">No job openings yet.</p>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-start justify-between rounded-lg border border-slate-700 bg-slate-700/20 p-4 hover:bg-slate-700/30 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-slate-100">{job.title}</p>
                      <p className="text-sm text-slate-400">{job.department}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        job.status === "Open"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-600/50 text-slate-300"
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Candidates Section */}
        <div className="space-y-6">
          {/* Add Candidate Form */}
          <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-slate-100 mb-4">Add Candidate</h2>
            <form onSubmit={handleCreateCandidate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  Candidate Name
                </label>
                <input
                  required
                  value={candidateForm.full_name}
                  onChange={(e) =>
                    setCandidateForm((f) => ({ ...f, full_name: e.target.value }))
                  }
                  placeholder="e.g., John Doe"
                  className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Email</label>
                <input
                  type="email"
                  required
                  value={candidateForm.email}
                  onChange={(e) =>
                    setCandidateForm((f) => ({ ...f, email: e.target.value }))
                  }
                  placeholder="e.g., john@example.com"
                  className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">
                  Job Opening
                </label>
                <select
                  required
                  value={candidateForm.job_id}
                  onChange={(e) =>
                    setCandidateForm((f) => ({ ...f, job_id: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-600 bg-slate-700/30 px-4 py-2.5 text-slate-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                >
                  <option value="">Choose a job...</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} ({job.department})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 px-6 py-2.5 font-medium text-white hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                Add Candidate
              </button>
            </form>
          </div>

          {/* Candidates List */}
          <div className="rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-slate-100 mb-4">
              Candidates ({candidates.length})
            </h2>
            {candidates.length === 0 ? (
              <p className="text-slate-400">No candidates yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="px-4 py-3 text-left font-medium text-slate-300">Name</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-300">Job</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-300">Status</th>
                      <th className="px-4 py-3 text-right font-medium text-slate-300">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {candidates.map((cand) => {
                      const job = jobs.find((j) => j.id === cand.job_id);
                      return (
                        <tr key={cand.id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-4 py-3">
                            <div className="font-medium text-slate-100">
                              {cand.full_name}
                            </div>
                            <div className="text-xs text-slate-400">{cand.email}</div>
                          </td>
                          <td className="px-4 py-3 text-slate-100">
                            {job ? job.title : `Job #${cand.job_id}`}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                                cand.status
                              )}`}
                            >
                              {cand.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-2">
                            {cand.status !== "Hired" && cand.status !== "Rejected" && (
                              <>
                                <button
                                  onClick={() =>
                                    updateCandidateStatus(
                                      cand.id,
                                      cand.status === "Applied"
                                        ? "Interviewing"
                                        : "Offered"
                                    )
                                  }
                                  className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                                >
                                  Next
                                </button>
                                <button
                                  onClick={() => updateCandidateStatus(cand.id, "Hired")}
                                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                                >
                                  Hire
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
    </div>
  );
}
