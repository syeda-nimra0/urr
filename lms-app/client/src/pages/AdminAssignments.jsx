import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../api/axios";
import { CheckCircle, Clock, AlertCircle, ExternalLink, Loader2, X } from "lucide-react";

export default function AdminAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [gradeForm, setGradeForm] = useState({ grade: "", feedback: "", status: "reviewed" });
  const [grading, setGrading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    API.get("/assignments/all")
      .then((res) => setAssignments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openGrade = (a) => {
    setSelected(a);
    setGradeForm({ grade: a.grade ?? "", feedback: a.feedback ?? "", status: "reviewed" });
    setMessage({ type: "", text: "" });
  };

  const handleGrade = async (e) => {
    e.preventDefault();
    setGrading(true);
    try {
      const res = await API.put(`/assignments/${selected._id}/grade`, gradeForm);
      setAssignments((prev) => prev.map((a) => (a._id === selected._id ? res.data : a)));
      setSelected(null);
      setMessage({ type: "success", text: "Assignment graded." });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Grading failed." });
    } finally {
      setGrading(false);
    }
  };

  const statusIcon = (s) => {
    if (s === "reviewed") return <CheckCircle size={14} className="text-green-600" />;
    if (s === "resubmit") return <AlertCircle size={14} className="text-red-500" />;
    return <Clock size={14} className="text-amber-500" />;
  };

  const statusLabel = (s) => ({ submitted: "Pending", reviewed: "Reviewed", resubmit: "Resubmit" }[s] || s);
  const statusClass = (s) => ({
    submitted: "bg-amber-100 text-amber-700",
    reviewed: "bg-green-100 text-green-700",
    resubmit: "bg-red-100 text-red-700",
  }[s] || "bg-gray-100 text-gray-600");

  const filtered = filter === "all" ? assignments : assignments.filter((a) => a.status === filter);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Assignments</h1>
        <p className="text-gray-500">Review and grade student submissions</p>
      </div>

      {message.text && !selected && (
        <div className={`rounded-lg px-3 py-2 text-sm mb-4 ${message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
          {message.text}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {["all", "submitted", "reviewed", "resubmit"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"}`}
          >
            {f === "all" ? "All" : statusLabel(f)}
            <span className="ml-1.5 text-xs opacity-70">
              ({f === "all" ? assignments.length : assignments.filter((a) => a.status === f).length})
            </span>
          </button>
        ))}
      </div>

      {/* Grade modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="font-semibold text-gray-900">Grade Assignment</h2>
                <p className="text-sm text-gray-500">{selected.student?.name}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              {/* Assignment info */}
              <div className="card p-3 mb-4 bg-gray-50">
                <p className="font-medium text-gray-800 text-sm">{selected.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{selected.course?.title}</p>
                {selected.description && (
                  <p className="text-xs text-gray-600 mt-2">{selected.description}</p>
                )}
                <a
                  href={selected.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline mt-2"
                >
                  <ExternalLink size={10} /> View submitted file
                </a>
              </div>

              {message.text && selected && (
                <div className={`rounded-lg px-3 py-2 text-sm mb-4 ${message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}>
                  {message.text}
                </div>
              )}

              <form onSubmit={handleGrade} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Grade (0–100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="input-field"
                    placeholder="e.g. 85"
                    value={gradeForm.grade}
                    onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Feedback</label>
                  <textarea
                    className="input-field resize-none"
                    rows={3}
                    placeholder="Write feedback for the student..."
                    value={gradeForm.feedback}
                    onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                  <select
                    className="input-field"
                    value={gradeForm.status}
                    onChange={(e) => setGradeForm({ ...gradeForm, status: e.target.value })}
                  >
                    <option value="reviewed">Reviewed</option>
                    <option value="resubmit">Request Resubmission</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={grading} className="btn-primary flex items-center gap-2">
                    {grading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle size={14} />}
                    {grading ? "Saving..." : "Submit Grade"}
                  </button>
                  <button type="button" onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Assignments table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Student</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Assignment</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Course</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden lg:table-cell">Grade</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((a) => (
                <tr key={a._id} className="hover:bg-gray-50/50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-800">{a.student?.name}</p>
                    <p className="text-xs text-gray-400">{a.student?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-800 line-clamp-1">{a.title}</p>
                    <p className="text-xs text-gray-400">{new Date(a.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell line-clamp-1">{a.course?.title}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${statusClass(a.status)}`}>
                      {statusIcon(a.status)} {statusLabel(a.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {a.grade !== null && a.grade !== undefined ? (
                      <span className="font-medium text-gray-800">{a.grade}/100</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <a href={a.fileUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-indigo-600">
                        <ExternalLink size={14} />
                      </a>
                      <button onClick={() => openGrade(a)} className="text-xs text-indigo-600 font-medium hover:underline">
                        {a.status === "reviewed" ? "Re-grade" : "Grade"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-gray-400">No assignments found.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
