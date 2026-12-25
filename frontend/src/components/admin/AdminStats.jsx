import {
  Ban,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Flag,
  GraduationCap,
  MailQuestion,
  MessageSquareWarning,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import Skeleton from '../common/Skeleton';

const ADMIN_STAT_DEFS = [
  { key: 'totalStudents', label: 'Registered Students', icon: GraduationCap, tone: 'bg-sky-50 text-sky-700' },
  { key: 'totalOwners', label: 'Registered Owners', icon: Users, tone: 'bg-navy-50 text-navy-800' },
  { key: 'verifiedOwners', label: 'Verified Owners', icon: UserCheck, tone: 'bg-emerald-50 text-emerald-700' },
  { key: 'pendingVerifications', label: 'Pending Verifications', icon: ShieldCheck, tone: 'bg-amber-50 text-amber-700' },
  { key: 'totalHostels', label: 'Total Listings', icon: Building2, tone: 'bg-navy-50 text-navy-800' },
  { key: 'pendingHostels', label: 'Pending Listings', icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
  { key: 'approvedHostels', label: 'Approved Listings', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
  { key: 'rejectedHostels', label: 'Rejected Listings', icon: XCircle, tone: 'bg-red-50 text-red-700' },
  { key: 'suspendedHostels', label: 'Suspended Listings', icon: Ban, tone: 'bg-red-100 text-red-800' },
  { key: 'totalInquiries', label: 'Total Inquiries', icon: MailQuestion, tone: 'bg-brand-50 text-brand-700' },
  { key: 'totalVisitRequests', label: 'Visit Requests', icon: CalendarClock, tone: 'bg-indigo-50 text-indigo-700' },
  { key: 'pendingReports', label: 'Pending Reports', icon: Flag, tone: 'bg-amber-50 text-amber-700' },
  { key: 'reviewsAwaitingModeration', label: 'Flagged Reviews', icon: MessageSquareWarning, tone: 'bg-red-50 text-red-700' },
];

export default function AdminStats({ stats, isLoading = false }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading platform statistics">
        {ADMIN_STAT_DEFS.map((item) => (
          <div key={item.key} className="card flex items-center justify-between p-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-6 w-12" />
            </div>
            <Skeleton className="h-10 w-10 rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {ADMIN_STAT_DEFS.map(({ key, label, icon: Icon, tone }) => {
        const value = typeof stats?.[key] === 'number' ? stats[key] : '—';
        return (
          <div key={key} className="card flex items-center justify-between p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-1 text-2xl font-bold text-navy-900" data-testid={`admin-stat-${key}`}>
                {value}
              </p>
            </div>
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
