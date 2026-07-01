import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout({ children, search, onSearchChange }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        search={search}
        onSearchChange={onSearchChange}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
      />
      <div className="flex flex-1">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}
