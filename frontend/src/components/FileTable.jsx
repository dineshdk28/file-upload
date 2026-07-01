import { getFileIcon, getExtensionLabel, formatBytes, formatDate } from '../utils/formatters';

export default function FileTable({ files, onClick, onMenuAction, canManage }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-400 border-b border-gray-100">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium hidden sm:table-cell">Type</th>
            <th className="px-4 py-3 font-medium hidden sm:table-cell">Size</th>
            <th className="px-4 py-3 font-medium hidden md:table-cell">Uploaded</th>
            {canManage && <th className="px-4 py-3 font-medium text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr
              key={file.id}
              className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
              onClick={() => onClick(file)}
            >
              <td className="px-4 py-3 flex items-center gap-2 truncate max-w-xs">
                <span>{getFileIcon(file.file_type)}</span>
                <span className="truncate">{file.original_filename}</span>
              </td>
              <td className="px-4 py-3 hidden sm:table-cell text-gray-500">
                {getExtensionLabel(file.file_type)}
              </td>
              <td className="px-4 py-3 hidden sm:table-cell text-gray-500">
                {formatBytes(file.file_size)}
              </td>
              <td className="px-4 py-3 hidden md:table-cell text-gray-500">
                {formatDate(file.uploaded_at)}
              </td>
              {canManage && (
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-2 text-gray-400">
                    <button title="Download" onClick={() => onMenuAction('download', file)} className="hover:text-brand-600">⬇</button>
                    <button title="Rename" onClick={() => onMenuAction('rename', file)} className="hover:text-brand-600">✏️</button>
                    <button title="Move" onClick={() => onMenuAction('move', file)} className="hover:text-brand-600">📁</button>
                    <button title="Delete" onClick={() => onMenuAction('delete', file)} className="hover:text-red-600">🗑</button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
