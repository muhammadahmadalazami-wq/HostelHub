import { LogOut, Menu, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDisplayName, getInitials } from '../../utils/formatters';

export default function AdminNavbar({ onOpenSidebar, pageTitle = 'Administration Dashboard' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const displayName = getDisplayName(user);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open admin menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="text-base font-semibold text-navy-900 sm:text-lg">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1 rounded-full border border-navy-200 bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-900 sm:inline-flex">
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Administrator</span>
        </span>

        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white"
            aria-hidden="true"
          >
            {getInitials(displayName)}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-sm font-semibold leading-tight text-slate-900">{displayName}</p>
            <p className="text-xs text-slate-500">{user?.email || ''}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
