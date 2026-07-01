import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ search, onSearchChange, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 gap-4 sticky top-0 z-30">
      <button
        className="md:hidden text-gray-500 text-xl"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
      >
        ☰
      </button>

      <div className="flex items-center gap-2 font-bold text-brand-600 text-lg shrink-0">
        <span>📁</span>
        <span className="hidden sm:inline">File Portal</span>
      </div>

      {onSearchChange && (
        <div className="flex-1 max-w-xl">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search files by name..."
            className="input-field"
          />
        </div>
      )}

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end leading-tight">
          <span className="text-sm font-medium">{user?.name}</span>
          <span className="text-xs text-gray-400 capitalize">{user?.role}</span>
        </div>
        <div className="w-9 h-9 rounded-full bg-brand-500 text-white flex items-center justify-center font-semibold">
          {user?.name?.[0]?.toUpperCase() || '?'}
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="btn-secondary text-sm"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
