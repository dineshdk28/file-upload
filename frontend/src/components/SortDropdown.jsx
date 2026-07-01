export function SortDropdown({ sortBy, order, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <select
        value={sortBy}
        onChange={(e) => onChange(e.target.value, order)}
        className="input-field !w-auto text-sm py-1.5"
      >
        <option value="uploaded_at">Date uploaded</option>
        <option value="filename">Filename</option>
        <option value="size">File size</option>
      </select>
      <button
        className="btn-secondary text-sm py-1.5 px-3"
        onClick={() => onChange(sortBy, order === 'asc' ? 'desc' : 'asc')}
        title="Toggle sort order"
      >
        {order === 'asc' ? '↑' : '↓'}
      </button>
    </div>
  );
}
