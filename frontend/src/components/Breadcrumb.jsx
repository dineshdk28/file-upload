import { Link } from 'react-router-dom';

export default function Breadcrumb({ trail = [] }) {
  return (
    <nav className="flex items-center flex-wrap gap-1 text-sm text-gray-500 mb-4">
      <Link to="/dashboard" className="hover:text-brand-600 font-medium">
        My Files
      </Link>
      {trail.map((item) => (
        <span key={item.id} className="flex items-center gap-1">
          <span className="text-gray-300">/</span>
          <Link to={`/folder/${item.id}`} className="hover:text-brand-600">
            {item.name}
          </Link>
        </span>
      ))}
    </nav>
  );
}
