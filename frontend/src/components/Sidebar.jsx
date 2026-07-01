import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-100'
    }`;

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:static top-16 md:top-0 left-0 h-[calc(100vh-4rem)] md:h-full w-64 bg-white border-r border-gray-200 p-4 flex flex-col gap-1 z-30 transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <NavLink to="/dashboard" className={linkClass} onClick={onClose}>
          🏠 My Files
        </NavLink>
        {user?.role === 'admin' && (
          <NavLink to="/admin" className={linkClass} onClick={onClose}>
            🛡️ Admin Panel
          </NavLink>
        )}

        <div className="mt-auto pt-4 border-t border-gray-100 text-xs text-gray-400 px-2">
          Logged in as <span className="font-medium text-gray-600">{user?.role}</span>
        </div>
      </aside>
    </>
  );
}
