import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../api/axios";
import { Users, BookOpen, CreditCard, Loader2, Search } from "lucide-react";

export default function AdminStudents() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    API.get("/enrollments/all")
      .then((res) => setEnrollments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Group enrollments by student
  const studentMap = {};
  enrollments.forEach((e) => {
    if (!e.student) return;
    const sid = e.student._id;
    if (!studentMap[sid]) {
      studentMap[sid] = {
        ...e.student,
        courses: [],
        paidCount: 0,
      };
    }
    studentMap[sid].courses.push(e.course);
    if (e.paymentStatus === "paid") studentMap[sid].paidCount++;
  });

  const students = Object.values(studentMap).filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Students</h1>
        <p className="text-gray-500">All enrolled students on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Students", value: students.length, Icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
          { label: "Total Enrollments", value: enrollments.length, Icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Paid Enrollments", value: enrollments.filter((e) => e.paymentStatus === "paid").length, Icon: CreditCard, color: "text-green-600", bg: "bg-green-50" },
        ].map(({ label, value, Icon, color, bg }) => (
          <div key={label} className="card p-4">
            <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-2`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-5 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or email..."
          className="input-field pl-10 py-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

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
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden md:table-cell">Enrolled Courses</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Paid</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide hidden lg:table-cell">Courses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {students.map((student) => {
                const initials = student.name
                  ? student.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
                  : "?";
                return (
                  <tr key={student._id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {initials}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{student.name}</p>
                          <p className="text-xs text-gray-400">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="font-medium text-gray-800">{student.courses.length}</span>
                    </td>
                    <td className="px-4 py-3">
                      {student.paidCount > 0 ? (
                        <span className="badge-premium">{student.paidCount} paid</span>
                      ) : (
                        <span className="badge-free">Free only</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {student.courses.slice(0, 3).map((c) => c && (
                          <span key={c._id} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                            {c.title}
                          </span>
                        ))}
                        {student.courses.length > 3 && (
                          <span className="text-xs text-gray-400">+{student.courses.length - 3} more</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {students.length === 0 && (
            <div className="py-12 text-center text-gray-400">No students found.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
