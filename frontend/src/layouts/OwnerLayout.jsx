import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import OwnerNavbar from '../components/owner/OwnerNavbar';
import OwnerSidebar from '../components/owner/OwnerSidebar';

export default function OwnerLayout({ pageTitle }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <OwnerSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <OwnerNavbar onOpenSidebar={() => setSidebarOpen(true)} pageTitle={pageTitle} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
