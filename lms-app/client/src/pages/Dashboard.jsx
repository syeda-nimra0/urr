import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import ProgressBar from "../components/ProgressBar";
import API from "../api/axios";
import {
  BookOpen, CheckCircle, Clock, TrendingUp, ArrowRight, Loader2,
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/enrollments/mine")
      .then((res) => setEnrollments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const completed = enrollments.filter((e) => e.percentComplete === 100);
  const inProgress = enrollments.filter(
    (e) => e.percentComplete > 0 && e.percentComplete < 100
  );

  const stats = [
    { label: "Enrolled Courses", value: enrollments.length, Icon: BookOpen, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "In Progress", value: inProgress.length, Icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Completed", value: completed.length, Icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    { label: "Overall Progress", value: enrollments.length > 0 ? `${Math.round(enrollments.reduce((s, e) => s + e.percentComplete, 0) / enrollments.length)}%` : "0%", Icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>
        <p className="text-gray-500 mt-1">Track your progress and continue learning</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, Icon, color, bg }) => (
          <div key={label} className="card p-5">
            <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* My courses */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">My Courses</h2>
        <Link to="/courses" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
          Browse more <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : enrollments.length === 0 ? (
        <div className="card p-12 text-center">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-1">No courses yet</h3>
          <p className="text-sm text-gray-500 mb-4">Enroll in a course to start learning</p>
          <Link to="/courses" className="btn-primary inline-flex">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            if (!course) return null;
            return (
              <div key={enrollment._id} className="card p-5 hover:shadow-md transition-shadow">
                <img
                  src={course.thumbnail || `https://placehold.co/400x200/6366f1/fff?text=${encodeURIComponent(course.title || "Course")}`}
                  alt={course.title}
                  className="w-full h-36 object-cover rounded-lg mb-4"
                />
                <span className="text-xs text-indigo-600 font-medium">{course.category}</span>
                <h3 className="font-semibold text-gray-800 mt-1 mb-3 line-clamp-2">
                  {course.title}
                </h3>
                <ProgressBar percent={enrollment.percentComplete} />
                <div className="mt-4">
                  <Link
                    to={`/courses/${course._id}`}
                    className="btn-primary w-full text-center text-sm py-2"
                  >
                    {enrollment.percentComplete === 100 ? "Review Course" : "Continue Learning"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
