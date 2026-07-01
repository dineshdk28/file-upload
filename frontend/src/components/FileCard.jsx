import { getFileIcon, getExtensionLabel, formatBytes, formatDate } from '../utils/formatters';

export default function FileCard({ file, onClick, onMenuAction, canManage }) {
  return (
    <div
      className="card p-4 flex flex-col gap-2 hover:shadow-md transition-shadow cursor-pointer group relative"
      onClick={() => onClick(file)}
    >
      <div className="flex items-start justify-between">
        <div className="text-3xl">{getFileIcon(file.file_type)}</div>
        {canManage && (
          <FileCardMenu file={file} onMenuAction={onMenuAction} />
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-800 truncate" title={file.original_filename}>
          {file.original_filename}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          {getExtensionLabel(file.file_type)} · {formatBytes(file.file_size)}
        </p>
        <p className="text-xs text-gray-400">{formatDate(file.uploaded_at)}</p>
      </div>
    </div>
  );
}

function FileCardMenu({ file, onMenuAction }) {
  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <details className="dropdown">
        <summary className="list-none cursor-pointer text-gray-400 hover:text-gray-600 px-1">
          ⋮
        </summary>
        <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-10 py-1 text-sm">
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-gray-50"
            onClick={() => onMenuAction('download', file)}
          >
            ⬇ Download
          </button>
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-gray-50"
            onClick={() => onMenuAction('rename', file)}
          >
            ✏️ Rename
          </button>
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-gray-50"
            onClick={() => onMenuAction('move', file)}
          >
            📁 Move
          </button>
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-red-50 text-red-600"
            onClick={() => onMenuAction('delete', file)}
          >
            🗑 Delete
          </button>
        </div>
      </details>
    </div>
  );
}
