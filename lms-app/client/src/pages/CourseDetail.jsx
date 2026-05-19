import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/DashboardLayout";
import ProgressBar from "../components/ProgressBar";
import API from "../api/axios";
import {
  BookOpen, Clock, BarChart2, Users, CheckCircle, Lock,
  PlayCircle, ChevronDown, ChevronUp, Loader2,
} from "lucide-react";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [expandedLesson, setExpandedLesson] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, enrollRes] = await Promise.all([
          API.get(`/courses/${id}`),
          user ? API.get(`/enrollments/check/${id}`) : Promise.resolve({ data: { isEnrolled: false } }),
        ]);
        setCourse(courseRes.data);
        setEnrollment(enrollRes.data);

        if (enrollRes.data.isEnrolled) {
          const prog = await API.get(`/progress/${id}`);
          setProgress(prog.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleEnroll = async () => {
    if (!user) return navigate("/login");
    if (course.isPremium) return navigate(`/checkout/${course._id}`);

    setEnrolling(true);
    try {
      await API.post("/enrollments", { courseId: id });
      setEnrollment({ isEnrolled: true });
      const prog = await API.get(`/progress/${id}`);
      setProgress(prog.data);
      setMessage("Successfully enrolled!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Enrollment failed.");
    } finally {
      setEnrolling(false);
    }
  };

  const handleCompleteLesson = async (lessonId) => {
    try {
      const res = await API.post(`/progress/${id}/complete-lesson`, { lessonId });
      setProgress(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-24">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!course) {
    return (
      <DashboardLayout>
        <div className="card p-12 text-center text-gray-500">Course not found.</div>
      </DashboardLayout>
    );
  }

  const isEnrolled = enrollment?.isEnrolled;
  const totalDuration = course.lessons.reduce((s, l) => s + (l.duration || 0), 0);

  return (
    <DashboardLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: course info */}
        <div className="lg:col-span-2 space-y-5">
          <img
            src={course.thumbnail || `https://placehold.co/800x400/6366f1/fff?text=${encodeURIComponent(course.title)}`}
            alt={course.title}
            className="w-full h-56 object-cover rounded-xl"
          />

          <div>
            <span className="text-sm text-indigo-600 font-medium">{course.category}</span>
            <h1 className="text-2xl font-bold text-gray-900 mt-1 mb-2">{course.title}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
              <span className="flex items-center gap-1"><BarChart2 size={14} /> {course.level}</span>
              <span className="flex items-center gap-1"><Users size={14} /> {course.enrollCount} students</span>
              <span className="flex items-center gap-1"><Clock size={14} /> {totalDuration}m total</span>
              <span className="flex items-center gap-1"><BookOpen size={14} /> {course.lessons.length} lessons</span>
            </div>
            <p className="text-gray-600">{course.description}</p>
          </div>

          {isEnrolled && progress && (
            <div className="card p-4">
              <h3 className="font-medium text-gray-800 mb-2">Your Progress</h3>
              <ProgressBar percent={progress.percentComplete} height="h-3" />
            </div>
          )}

          {/* Lessons list */}
          <div className="card divide-y divide-gray-100">
            <div className="p-4 pb-3">
              <h3 className="font-semibold text-gray-900">Course Content</h3>
              <p className="text-sm text-gray-500">{course.lessons.length} lessons</p>
            </div>
            {course.lessons.map((lesson, i) => {
              const isCompleted = progress?.completedLessons?.includes(lesson._id);
              const isExpanded = expandedLesson === lesson._id;
              const canAccess = isEnrolled || lesson.isFree;

              return (
                <div key={lesson._id}>
                  <button
                    className="w-full text-left p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors"
                    onClick={() => canAccess && setExpandedLesson(isExpanded ? null : lesson._id)}
                  >
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium ${isCompleted ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {isCompleted ? <CheckCircle size={14} /> : i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{lesson.title}</p>
                      {lesson.duration > 0 && (
                        <p className="text-xs text-gray-400">{lesson.duration} min</p>
                      )}
                    </div>
                    {canAccess ? (
                      isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />
                    ) : (
                      <Lock size={14} className="text-gray-400" />
                    )}
                  </button>

                  {isExpanded && canAccess && (
                    <div className="px-4 pb-4 bg-gray-50">
                      {lesson.videoUrl && (
                        <div className="mb-3 aspect-video">
                          <iframe
                            src={lesson.videoUrl}
                            title={lesson.title}
                            className="w-full h-full rounded-lg"
                            allowFullScreen
                          />
                        </div>
                      )}
                      {lesson.content && (
                        <p className="text-sm text-gray-600 mb-3">{lesson.content}</p>
                      )}
                      {isEnrolled && !isCompleted && (
                        <button
                          onClick={() => handleCompleteLesson(lesson._id)}
                          className="btn-primary text-sm py-2 flex items-center gap-2"
                        >
                          <CheckCircle size={14} /> Mark as Complete
                        </button>
                      )}
                      {isCompleted && (
                        <span className="text-sm text-green-600 flex items-center gap-1">
                          <CheckCircle size={14} /> Completed
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: enrollment card */}
        <div>
          <div className="card p-5 sticky top-6">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {course.isPremium ? `$${course.price}` : "Free"}
            </div>
            {course.isPremium && <span className="badge-premium mb-4 inline-block">Premium Course</span>}

            {message && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg px-3 py-2 text-sm mb-3">
                {message}
              </div>
            )}

            {isEnrolled ? (
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-green-600 font-medium mb-2">
                  <CheckCircle size={18} /> Enrolled
                </div>
                <p className="text-sm text-gray-500">Progress: {progress?.percentComplete || 0}%</p>
              </div>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {enrolling ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle size={16} />}
                {course.isPremium ? "Buy Now" : "Enroll Free"}
              </button>
            )}

            <div className="mt-5 space-y-2 text-sm text-gray-500 border-t pt-4">
              <p className="flex items-center gap-2"><BookOpen size={14} /> {course.lessons.length} lessons</p>
              <p className="flex items-center gap-2"><Clock size={14} /> {totalDuration} minutes total</p>
              <p className="flex items-center gap-2"><BarChart2 size={14} /> {course.level}</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
