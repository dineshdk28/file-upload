export default function LoadingSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-4 flex flex-col gap-3">
          <div className="skeleton h-10 w-10 rounded-lg" />
          <div className="skeleton h-3 w-3/4" />
          <div className="skeleton h-2 w-1/2" />
        </div>
      ))}
    </div>
  );
}
