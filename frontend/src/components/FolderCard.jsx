import { useNavigate } from 'react-router-dom';

export default function FolderCard({ folder, onRename, onDelete, canManage }) {
  const navigate = useNavigate();

  return (
    <div
      className="card p-4 flex items-center gap-3 hover:shadow-md transition-shadow cursor-pointer group"
      onClick={() => navigate(`/folder/${folder.id}`)}
    >
      <div className="text-3xl">📁</div>
      <p className="text-sm font-medium text-gray-800 truncate flex-1" title={folder.name}>
        {folder.name}
      </p>
      {canManage && (
        <div
          className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="text-gray-400 hover:text-brand-600 text-sm"
            title="Rename"
            onClick={() => onRename(folder)}
          >
            ✏️
          </button>
          <button
            className="text-gray-400 hover:text-red-600 text-sm"
            title="Delete"
            onClick={() => onDelete(folder)}
          >
            🗑
          </button>
        </div>
      )}
    </div>
  );
}
