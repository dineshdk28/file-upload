export default function EmptyState({ icon = '📂', title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
      <div className="text-5xl mb-3">{icon}</div>
      <p className="font-medium text-gray-600">{title}</p>
      {subtitle && <p className="text-sm mt-1">{subtitle}</p>}
    </div>
  );
}
