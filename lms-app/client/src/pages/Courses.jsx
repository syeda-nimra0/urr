import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";
import DashboardLayout from "../components/DashboardLayout";
import API from "../api/axios";
import { Search, Filter, Loader2 } from "lucide-react";

const CATEGORIES = ["All", "Web Development", "Mobile Development", "Data Science", "Design", "DevOps", "Business", "Other"];
const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [showFree, setShowFree] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (category !== "All") params.append("category", category);
    if (level !== "All") params.append("level", level);
    if (showFree) params.append("free", "true");

    API.get(`/courses?${params}`)
      .then((res) => setCourses(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, category, level, showFree]);

  const content = (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">All Courses</h1>
        <p className="text-gray-500">Explore our full course catalog</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            className="input-field pl-10 py-2"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field w-auto py-2"
        >
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="input-field w-auto py-2"
        >
          {LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={showFree}
            onChange={(e) => setShowFree(e.target.checked)}
            className="accent-indigo-600"
          />
          Free only
        </label>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : courses.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">
          No courses found matching your filters.
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{courses.length} course{courses.length !== 1 ? "s" : ""} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        </>
      )}
    </div>
  );

  if (user) return <DashboardLayout>{content}</DashboardLayout>;
  return <div className="max-w-7xl mx-auto p-8">{content}</div>;
}
