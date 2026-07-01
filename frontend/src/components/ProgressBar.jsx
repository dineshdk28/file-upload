export default function ProgressBar({ percent = 0, label }) {
  return (
    <div className="w-full">
      {label && <div className="text-xs text-gray-500 mb-1 truncate">{label}</div>}
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className="bg-brand-500 h-2 rounded-full transition-all duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
