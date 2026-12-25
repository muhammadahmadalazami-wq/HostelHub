import {
  Bell,
  Building2,
  CalendarClock,
  Check,
  MailQuestion,
  Plus,
  RefreshCw,
  ShieldCheck,
  BedDouble,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useOwnerDashboard from '../../hooks/useOwnerDashboard';
import OwnerStats from '../../components/owner/OwnerStats';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import VerificationStatus from '../../components/owner/VerificationStatus';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { formatDate, formatDateTime, getDisplayName } from '../../utils/formatters';
import { getOwnerVerificationStatus, isEmailVerified } from '../../utils/permissionHelpers';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const {
    stats,
    recentInquiries,
    recentVisits,
    hostelStatuses,
    availabilitySummary,
    notifications,
    isLoading,
    error,
    notificationsError,
    refetch,
    markNotificationRead,
  } = useOwnerDashboard();

  const verificationStatus = getOwnerVerificationStatus(user);
  const emailVerified = isEmailVerified(user);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
    } catch {
      // Silently ignore; user can retry on refresh
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              Owner Dashboard
            </p>
            <h2 className="mt-1 text-2xl font-bold text-navy-900">
              Welcome back, {getDisplayName(user)}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>Account verification:</span>
              <VerificationStatus status={verificationStatus} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/owner/hostels" className="btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Manage Hostels</span>
            </Link>
            <Link to="/owner/verification" className="btn-secondary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Verification</span>
            </Link>
            <button
              type="button"
              onClick={refetch}
              disabled={isLoading}
              className="btn-secondary"
              aria-label="Refresh dashboard"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {!emailVerified && (
        <Alert variant="warning" title="Email verification pending">
          Please verify your email address from your inbox to unlock full owner features.
        </Alert>
      )}

      {error && (
        <Alert variant="error" title="Could not load dashboard data">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={refetch}
              className="shrink-0 text-xs font-semibold underline hover:opacity-80"
            >
              Try again
            </button>
          </div>
        </Alert>
      )}

      {/* Database-backed Summary Cards */}
      <OwnerStats stats={stats} isLoading={isLoading} />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Inquiries */}
        <section className="card p-5" aria-labelledby="recent-inquiries-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="recent-inquiries-heading" className="text-base font-semibold text-navy-900">
              Recent Inquiries
            </h3>
            <Link to="/owner/inquiries" className="text-xs font-semibold text-brand-700 hover:underline">
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : recentInquiries.length === 0 ? (
            <EmptyState
              icon={MailQuestion}
              title="No inquiries yet"
              description="Student inquiries sent to your approved hostels will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentInquiries.map((inquiry) => (
                <li key={inquiry.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {inquiry.hostelName || inquiry.hostel?.name || 'Hostel'}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{inquiry.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {inquiry.studentName || inquiry.student?.fullName || 'Student'} ·{' '}
                        {formatDateTime(inquiry.createdAt || inquiry.created_at)}
                      </p>
                    </div>
                    <OwnerStatusBadge status={inquiry.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Physical Visit Requests */}
        <section className="card p-5" aria-labelledby="recent-visits-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="recent-visits-heading" className="text-base font-semibold text-navy-900">
              Recent Visit Requests
            </h3>
            <Link to="/owner/visits" className="text-xs font-semibold text-brand-700 hover:underline">
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : recentVisits.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No visit requests yet"
              description="Physical visit requests are not confirmed bookings; student requests will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentVisits.map((visit) => (
                <li key={visit.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {visit.hostelName || visit.hostel?.name || 'Hostel'}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Preferred: {formatDate(visit.preferredDate || visit.preferred_date)}
                        {visit.preferredTime || visit.preferred_time
                          ? ` at ${visit.preferredTime || visit.preferred_time}`
                          : ''}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {visit.studentName || visit.student?.fullName || 'Student'}
                      </p>
                    </div>
                    <OwnerStatusBadge status={visit.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Hostel Listing Status */}
        <section className="card p-5" aria-labelledby="listing-status-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="listing-status-heading" className="text-base font-semibold text-navy-900">
              Hostel Listing Status
            </h3>
            <Link to="/owner/hostels" className="text-xs font-semibold text-brand-700 hover:underline">
              Manage
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : hostelStatuses.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No hostel listings yet"
              description="Save a draft listing or submit a completed hostel for admin approval."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {hostelStatuses.map((hostel) => (
                <li key={hostel.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{hostel.name}</p>
                    <p className="text-xs text-slate-500">
                      {[hostel.area, hostel.city].filter(Boolean).join(', ') || 'Location pending'}
                    </p>
                  </div>
                  <OwnerStatusBadge status={hostel.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Availability Summary */}
        <section className="card p-5" aria-labelledby="availability-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="availability-heading" className="text-base font-semibold text-navy-900">
              Availability Summary
            </h3>
            <Link to="/owner/availability" className="text-xs font-semibold text-brand-700 hover:underline">
              Update beds
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : availabilitySummary.length === 0 ? (
            <EmptyState
              icon={BedDouble}
              title="No room availability recorded"
              description="Add rooms to your hostels to track available beds and last update timestamps."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {availabilitySummary.map((item) => (
                <li key={item.hostelId || item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.hostelName || item.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Last updated: {formatDateTime(item.lastAvailabilityUpdate || item.last_availability_update)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-navy-900">
                    {item.availableBeds ?? 0} / {item.totalBeds ?? 0} beds
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Notifications */}
      <section className="card p-5" aria-labelledby="notifications-heading">
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-navy-700" aria-hidden="true" />
          <h3 id="notifications-heading" className="text-base font-semibold text-navy-900">
            Recent Account Notifications
          </h3>
        </div>

        {notificationsError && (
          <Alert variant="warning" className="mb-3">
            {notificationsError}
          </Alert>
        )}

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="Verification updates, listing review decisions, and student alerts will appear here."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {notifications.map((note) => {
              const isRead = Boolean(note.isRead ?? note.is_read);
              return (
                <li
                  key={note.id}
                  className={`flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0 ${
                    isRead ? 'opacity-70' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{note.title || 'Notification'}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{note.body || note.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatDateTime(note.createdAt || note.created_at)}
                    </p>
                  </div>
                  {!isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(note.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Mark read</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
