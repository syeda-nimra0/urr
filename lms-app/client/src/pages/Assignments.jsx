import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../api/axios";
import {
  Upload, FileText, CheckCircle, Clock, AlertCircle, Loader2, Trash2,
} from "lucide-react";

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", courseId: "", file: null });
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    Promise.all([
      API.get("/assignments/mine"),
      API.get("/enrollments/mine"),
    ]).then(([aRes, eRes]) => {
      setAssignments(aRes.data);
      setCourses(eRes.data.map((e) => e.course).filter(Boolean));
    }).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.file) return setMessage({ type: "error", text: "Please select a file." });
    if (!form.courseId) return setMessage({ type: "error", text: "Please select a course." });

    setUploading(true);
    setMessage({ type: "", text: "" });

    const fd = new FormData();
    fd.append("file", form.file);
    fd.append("title", form.title);
    fd.append("description", form.description);
    fd.append("courseId", form.courseId);

    try {
      const res = await API.post("/assignments", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAssignments((prev) => [res.data, ...prev]);
      setForm({ title: "", description: "", courseId: "", file: null });
      setMessage({ type: "success", text: "Assignment submitted successfully!" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Upload failed." });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this assignment?")) return;
    try {
      await API.delete(`/assignments/${id}`);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed.");
    }
  };

  const statusIcon = (status) => {
    if (status === "reviewed") return <CheckCircle size={14} className="text-green-600" />;
    if (status === "resubmit") return <AlertCircle size={14} className="text-red-500" />;
    return <Clock size={14} className="text-amber-500" />;
  };

  const statusLabel = (status) => {
    const map = { submitted: "Pending Review", reviewed: "Reviewed", resubmit: "Resubmit Required" };
    return map[status] || status;
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Assignments</h1>
        <p className="text-gray-500">Submit and track your assignments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload form */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Upload size={16} /> Submit Assignment
          </h2>

          {message.text && (
            <div className={`rounded-lg px-3 py-2 text-sm mb-4 ${
              message.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
              <select
                className="input-field py-2"
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                required
              >
                <option value="">Select a course</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                className="input-field"
                placeholder="Assignment title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                placeholder="Brief description (optional)"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
                className="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                onChange={(e) => setForm({ ...form, file: e.target.files[0] })}
              />
              <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX, JPG, PNG, ZIP</p>
            </div>
            <button
              type="submit"
              disabled={uploading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload size={14} />}
              {uploading ? "Uploading..." : "Submit"}
            </button>
          </form>
        </div>

        {/* Assignments list */}
        <div className="lg:col-span-2">
          <h2 className="font-semibold text-gray-900 mb-4">My Submissions</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            </div>
          ) : assignments.length === 0 ? (
            <div className="card p-10 text-center">
              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No assignments submitted yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {assignments.map((a) => (
                <div key={a._id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {statusIcon(a.status)}
                        <span className="text-xs text-gray-500">{statusLabel(a.status)}</span>
                      </div>
                      <h3 className="font-medium text-gray-800 truncate">{a.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {a.course?.title} &bull; {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                      {a.grade !== null && a.grade !== undefined && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium text-indigo-600">Grade: {a.grade}/100</span>
                          {a.feedback && <p className="text-gray-500 mt-1">{a.feedback}</p>}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <a
                        href={a.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        View file
                      </a>
                      {a.status === "submitted" && (
                        <button
                          onClick={() => handleDelete(a._id)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
