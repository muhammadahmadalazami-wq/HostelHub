import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  Flag,
  GraduationCap,
  LayoutDashboard,
  MessageSquareWarning,
  Settings,
  Shield,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, active: true },
  { to: '/admin/verifications', label: 'Verification Queue', icon: ShieldCheck, active: true },
  { to: '/admin/owners', label: 'Manage Owners', icon: UserCheck, active: true },
  { to: '/admin/moderation', label: 'Listing Moderation', icon: ClipboardList, active: true },
  { to: '/admin/hostels', label: 'Manage Hostels', icon: Building2, active: true },
  { to: '/admin/reviews', label: 'Review Moderation', icon: MessageSquareWarning, active: true },
  { to: '/admin/reports', label: 'Reports', icon: Flag, active: true },
  { to: '/admin/users', label: 'Users', icon: Users, active: true },
  { to: '/admin/catalog', label: 'Catalog', icon: GraduationCap, active: true },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: AlertTriangle, active: true },
  { to: '/admin/settings', label: 'Settings', icon: Settings, active: true },
];

export default function AdminSidebar({ isOpen = false, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-white">HostelHub</p>
              <p className="text-[11px] font-medium text-slate-400">Admin Console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {ADMIN_NAV_ITEMS.map(({ to, label, icon: Icon, phase }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </span>
              {phase && (
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                  P{phase}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <p className="text-xs leading-relaxed text-slate-400">
            All moderation decisions are audited with admin identity, reason, and server timestamp.
          </p>
        </div>
      </aside>
    </>
  );
}
