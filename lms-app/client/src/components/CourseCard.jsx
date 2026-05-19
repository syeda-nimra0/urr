import { Link } from "react-router-dom";
import { Users, Clock, BarChart2, Lock } from "lucide-react";

export default function CourseCard({ course }) {
  const totalDuration = course.lessons?.reduce((sum, l) => sum + (l.duration || 0), 0) || 0;

  return (
    <div className="card overflow-hidden hover:shadow-md transition-shadow duration-200 flex flex-col">
      {/* Thumbnail */}
      <div className="relative">
        <img
          src={course.thumbnail || `https://placehold.co/400x220/6366f1/ffffff?text=${encodeURIComponent(course.title)}`}
          alt={course.title}
          className="w-full h-44 object-cover"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {course.isPremium ? (
            <span className="badge-premium flex items-center gap-1">
              <Lock size={10} /> Premium
            </span>
          ) : (
            <span className="badge-free">Free</span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs text-indigo-600 font-medium mb-1">{course.category}</span>
        <h3 className="font-semibold text-gray-800 mb-1.5 line-clamp-2 leading-snug">
          {course.title}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{course.description}</p>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
          <span className="flex items-center gap-1">
            <Users size={12} /> {course.enrollCount || 0}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} /> {totalDuration > 0 ? `${totalDuration}m` : `${course.lessons?.length || 0} lessons`}
          </span>
          <span className="flex items-center gap-1">
            <BarChart2 size={12} /> {course.level || "Beginner"}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-indigo-600">
            {course.isPremium ? `$${course.price}` : "Free"}
          </span>
          <Link
            to={`/courses/${course._id}`}
            className="btn-primary py-2 px-4 text-sm"
          >
            View Course
          </Link>
        </div>
      </div>
    </div>
  );
}
