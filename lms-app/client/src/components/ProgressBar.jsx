export default function ProgressBar({ percent = 0, showLabel = true, height = "h-2" }) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));

  const color =
    clamped === 100
      ? "bg-green-500"
      : clamped >= 50
      ? "bg-indigo-500"
      : "bg-indigo-300";

  return (
    <div className="w-full">
      <div className={`w-full bg-gray-100 rounded-full ${height}`}>
        <div
          className={`${color} ${height} rounded-full transition-all duration-500`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-gray-500 mt-1">{clamped}% complete</p>
      )}
    </div>
  );
}
