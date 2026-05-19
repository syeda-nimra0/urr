import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../api/axios";
import {
  Plus, Pencil, Trash2, Eye, EyeOff, BookOpen, Loader2, X, Check,
} from "lucide-react";

const CATEGORIES = ["Web Development", "Mobile Development", "Data Science", "Design", "DevOps", "Business", "Other"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const emptyForm = {
  title: "", description: "", category: "Web Development", level: "Beginner",
  price: "", isPremium: false, tags: "", thumbnail: null,
};

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Lesson modal state
  const [lessonCourse, setLessonCourse] = useState(null);
  const [lessonForm, setLessonForm] = useState({ title: "", videoUrl: "", content: "", duration: "", isFree: false });
  const [addingLesson, setAddingLesson] = useState(false);

  const fetchCourses = () => {
    setLoading(true);
    API.get("/courses/admin/all")
      .then((res) => setCourses(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage({ type: "", text: "" });
  };

  const openEdit = (course) => {
    setEditing(course);
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
      level: course.level,
      price: course.price,
      isPremium: course.isPremium,
      tags: (course.tags || []).join(", "),
      thumbnail: null,
    });
    setShowForm(true);
    setMessage({ type: "", text: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === "thumbnail" && v) fd.append("thumbnail", v);
      else if (k !== "thumbnail") fd.append(k, v);
    });

    try {
      if (editing) {
        const res = await API.put(`/courses/${editing._id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setCourses((prev) => prev.map((c) => (c._id === editing._id ? res.data : c)));
      } else {
        const res = await API.post("/courses", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setCourses((prev) => [res.data, ...prev]);
      }
      setShowForm(false);
      setMessage({ type: "success", text: editing ? "Course updated." : "Course created." });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Save failed." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this course? This cannot be undone.")) return;
    try {
      await API.delete(`/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed.");
    }
  };

  const handleTogglePublish = async (id) => {
    try {
      const res = await API.put(`/courses/${id}/publish`);
      setCourses((prev) =>
        prev.map((c) => (c._id === id ? { ...c, isPublished: res.data.isPublished } : c))
      );
    } catch (err) {
      alert("Could not toggle publish status.");
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setAddingLesson(true);
    try {
      const res = await API.post(`/courses/${lessonCourse._id}/lessons`, lessonForm);
      setCourses((prev) => prev.map((c) => (c._id === lessonCourse._id ? res.data : c)));
      setLessonForm({ title: "", videoUrl: "", content: "", duration: "", isFree: false });
      setLessonCourse(res.data);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add lesson.");
    } finally {
      setAddingLesson(false);
    }
  };

  const handleDeleteLesson = async (courseId, lessonId) => {
    try {
      const res = await API.delete(`/courses/${courseId}/lessons/${lessonId}`);
      setCourses((prev) => prev.map((c) => (c._id === courseId ? res.data : c)));
      setLessonCourse(res.data);
    } catch (err) {
      alert("Failed to delete lesson.");
    }
  };

  const msgClass = (type) =>
    `rounded-lg px-3 py-2 text-sm mb-4 ${type === "error"
      ? "bg-red-50 text-red-700 border border-red-200"
      : "bg-green-50 text-green-700 border border-green-200"}`;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Manage Courses</h1>
          <p className="text-gray-500">Create, edit, and publish courses</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Course
        </button>
      </div>

      {message.text && !showForm && (
        <div className={msgClass(message.type)}>{message.text}</div>
      )}

      {/* Course form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="font-semibold text-gray-900">
                {editing ? "Edit Course" : "Create New Course"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            {message.text && showForm && (
              <div className={`${msgClass(message.type)} mx-5 mt-4`}>{message.text}</div>
            )}

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
                <textarea className="input-field resize-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                  <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Level</label>
                  <select className="input-field" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                    {LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPremium}
                    onChange={(e) => setForm({ ...form, isPremium: e.target.checked })}
                    className="accent-indigo-600"
                  />
                  <span className="text-sm font-medium text-gray-700">Premium course</span>
                </label>
                {form.isPremium && (
                  <div className="flex-1">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="input-field"
                      placeholder="Price (USD)"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags (comma separated)</label>
                <input className="input-field" placeholder="react, javascript, frontend" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Thumbnail image</label>
                <input
                  type="file"
                  accept="image/*"
                  className="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-indigo-50 file:text-indigo-700"
                  onChange={(e) => setForm({ ...form, thumbnail: e.target.files[0] })}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={14} />}
                  {saving ? "Saving..." : editing ? "Update Course" : "Create Course"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lessons modal */}
      {lessonCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="font-semibold text-gray-900">Lessons</h2>
                <p className="text-sm text-gray-500">{lessonCourse.title}</p>
              </div>
              <button onClick={() => setLessonCourse(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              {/* Add lesson form */}
              <form onSubmit={handleAddLesson} className="card p-4 mb-5 space-y-3">
                <h3 className="font-medium text-gray-800 text-sm">Add New Lesson</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Title *</label>
                    <input className="input-field text-sm py-2" value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} required />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Duration (minutes)</label>
                    <input type="number" min="0" className="input-field text-sm py-2" value={lessonForm.duration} onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Video URL (YouTube embed or direct)</label>
                  <input className="input-field text-sm py-2" placeholder="https://..." value={lessonForm.videoUrl} onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Content / Notes</label>
                  <textarea className="input-field resize-none text-sm py-2" rows={2} value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} />
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" className="accent-indigo-600" checked={lessonForm.isFree} onChange={(e) => setLessonForm({ ...lessonForm, isFree: e.target.checked })} />
                    Free preview lesson
                  </label>
                  <button type="submit" disabled={addingLesson} className="btn-primary text-sm py-2 flex items-center gap-1.5">
                    {addingLesson ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus size={12} />}
                    Add Lesson
                  </button>
                </div>
              </form>

              {/* Lesson list */}
              <div className="space-y-2">
                {lessonCourse.lessons?.length === 0 && (
                  <p className="text-center text-gray-400 text-sm py-6">No lessons yet</p>
                )}
                {lessonCourse.lessons?.map((lesson, i) => (
                  <div key={lesson._id} className="flex items-center gap-3 card p-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-medium flex-shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{lesson.title}</p>
                      <p className="text-xs text-gray-400">
                        {lesson.duration ? `${lesson.duration}m` : "No duration"}
                        {lesson.isFree && " · Free preview"}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteLesson(lessonCourse._id, lesson._id)}
                      className="text-red-400 hover:text-red-600 flex-shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Courses table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Course</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden lg:table-cell">Lessons</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Price</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {courses.map((course) => (
                <tr key={course._id} className="hover:bg-gray-50/50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={course.thumbnail || `https://placehold.co/40x30/6366f1/fff?text=C`}
                        alt={course.title}
                        className="w-10 h-8 object-cover rounded"
                      />
                      <div>
                        <p className="font-medium text-gray-800 line-clamp-1">{course.title}</p>
                        <p className="text-xs text-gray-400">{course.enrollCount} students</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{course.category}</td>
                  <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                    <button
                      onClick={() => setLessonCourse(course)}
                      className="flex items-center gap-1 text-indigo-600 hover:underline"
                    >
                      <BookOpen size={12} /> {course.lessons?.length || 0}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    {course.isPremium ? (
                      <span className="badge-premium">${course.price}</span>
                    ) : (
                      <span className="badge-free">Free</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${course.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {course.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleTogglePublish(course._id)}
                        title={course.isPublished ? "Unpublish" : "Publish"}
                        className="text-gray-400 hover:text-indigo-600"
                      >
                        {course.isPublished ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                      <button onClick={() => openEdit(course)} className="text-gray-400 hover:text-blue-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(course._id)} className="text-gray-400 hover:text-red-600">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {courses.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              No courses yet. Click &quot;New Course&quot; to create one.
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
