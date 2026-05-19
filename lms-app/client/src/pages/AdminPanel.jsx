import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../api/axios";
import { BookOpen, Users, FileText, TrendingUp, Loader2 } from "lucide-react";

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/courses/admin/all"),
      API.get("/enrollments/all"),
      API.get("/assignments/all"),
    ])
      .then(([courses, enrollments, assignments]) => {
        setStats({
          totalCourses: courses.data.length,
          publishedCourses: courses.data.filter((c) => c.isPublished).length,
          totalEnrollments: enrollments.data.length,
          paidEnrollments: enrollments.data.filter((e) => e.paymentStatus === "paid").length,
          totalAssignments: assignments.data.length,
          pendingAssignments: assignments.data.filter((a) => a.status === "submitted").length,
          // Unique students
          totalStudents: new Set(enrollments.data.map((e) => e.student?._id)).size,
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        { label: "Total Courses", value: stats.totalCourses, sub: `${stats.publishedCourses} published`, Icon: BookOpen, color: "text-indigo-600", bg: "bg-indigo-50" },
        { label: "Total Students", value: stats.totalStudents, sub: `${stats.totalEnrollments} enrollments`, Icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
        { label: "Assignments", value: stats.totalAssignments, sub: `${stats.pendingAssignments} pending review`, Icon: FileText, color: "text-amber-600", bg: "bg-amber-50" },
        { label: "Paid Enrollments", value: stats.paidEnrollments, sub: "via Stripe", Icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Admin Overview</h1>
        <p className="text-gray-500">Platform summary and statistics</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(({ label, value, sub, Icon, color, bg }) => (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="text-3xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-600 font-medium mt-0.5">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
