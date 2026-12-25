import {
  BedDouble,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileEdit,
  Layers,
  MailQuestion,
  XCircle,
} from 'lucide-react';
import Skeleton from '../common/Skeleton';

const STAT_DEFINITIONS = [
  { key: 'totalHostels', label: 'Total Listings', icon: Building2, tone: 'bg-navy-50 text-navy-800' },
  { key: 'approvedHostels', label: 'Approved Listings', icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
  { key: 'pendingHostels', label: 'Pending Listings', icon: Clock3, tone: 'bg-amber-50 text-amber-700' },
  { key: 'rejectedHostels', label: 'Rejected Listings', icon: XCircle, tone: 'bg-red-50 text-red-700' },
  { key: 'draftHostels', label: 'Draft Listings', icon: FileEdit, tone: 'bg-slate-100 text-slate-700' },
  { key: 'totalRooms', label: 'Total Rooms', icon: Layers, tone: 'bg-brand-50 text-brand-700' },
  { key: 'availableBeds', label: 'Available Beds', icon: BedDouble, tone: 'bg-indigo-50 text-indigo-700' },
  { key: 'newInquiries', label: 'New Inquiries', icon: MailQuestion, tone: 'bg-sky-50 text-sky-700' },
  { key: 'pendingVisitRequests', label: 'Pending Visits', icon: CalendarClock, tone: 'bg-amber-50 text-amber-700' },
];

export default function OwnerStats({ stats, isLoading = false }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading dashboard statistics">
        {STAT_DEFINITIONS.map((item) => (
          <div key={item.key} className="card flex items-center justify-between p-5">
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-7 w-14" />
            </div>
            <Skeleton className="h-10 w-10 rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {STAT_DEFINITIONS.map(({ key, label, icon: Icon, tone }) => {
        const rawValue = stats?.[key];
        const value = typeof rawValue === 'number' ? rawValue : '—';
        return (
          <div key={key} className="card flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-1.5 text-2xl font-bold text-navy-900" data-testid={`stat-${key}`}>
                {value}
              </p>
            </div>
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
