import { NavLink } from 'react-router-dom';
import {
  Building2,
  CalendarClock,
  BedDouble,
  ClipboardCheck,
  LayoutDashboard,
  MessageSquare,
  MailQuestion,
  ShieldCheck,
  UserCircle2,
  X,
} from 'lucide-react';

export const OWNER_NAV_ITEMS = [
  { to: '/owner/dashboard', label: 'Dashboard', icon: LayoutDashboard, active: true },
  { to: '/owner/hostels', label: 'My Hostels', icon: Building2, active: true },
  { to: '/owner/rooms', label: 'Rooms & Beds', icon: BedDouble, active: true },
  { to: '/owner/availability', label: 'Availability', icon: ClipboardCheck, active: true },
  { to: '/owner/inquiries', label: 'Inquiries', icon: MailQuestion, active: true },
  { to: '/owner/visits', label: 'Visit Requests', icon: CalendarClock, active: true },
  { to: '/owner/messages', label: 'Messages', icon: MessageSquare, active: true },
  { to: '/owner/verification', label: 'Verification', icon: ShieldCheck, active: true },
  { to: '/owner/profile', label: 'Profile', icon: UserCircle2, active: true },
];

export default function OwnerSidebar({ isOpen = false, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Owner navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-navy-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-white">HostelHub</p>
              <p className="text-[11px] font-medium text-navy-300">Owner Portal</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-navy-300 hover:bg-navy-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {OWNER_NAV_ITEMS.map(({ to, label, icon: Icon, phase }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'text-navy-200 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </span>
              {phase && (
                <span className="rounded bg-navy-800 px-1.5 py-0.5 text-[10px] font-semibold text-navy-300">
                  P{phase}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-navy-800 p-4">
          <p className="text-xs leading-relaxed text-navy-300">
            Owner verification and hostel listing approval are reviewed separately by HostelHub Admins.
          </p>
        </div>
      </aside>
    </>
  );
}
