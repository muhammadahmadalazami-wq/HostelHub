import {
  Activity,
  Building2,
  Flag,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useAdminDashboard from '../../hooks/useAdminDashboard';
import AdminStats from '../../components/admin/AdminStats';
import OwnerStatusBadge from '../../components/owner/OwnerStatusBadge';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Skeleton from '../../components/common/Skeleton';
import { formatDateTime } from '../../utils/formatters';

export default function AdminDashboard() {
  const {
    stats,
    recentRegistrations,
    recentOwnerSubmissions,
    recentHostelSubmissions,
    recentReports,
    recentModerationActivity,
    isLoading,
    error,
    refetch,
  } = useAdminDashboard();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              Platform Overview
            </p>
            <h2 className="mt-1 text-2xl font-bold text-navy-900">Administration Dashboard</h2>
            <p className="mt-1 text-sm text-slate-600">
              Monitor verifications, hostel approvals, user activity, reports, and moderation logs.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/admin/verifications" className="btn-primary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Verification Queue</span>
            </Link>
            <Link to="/admin/moderation" className="btn-secondary">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Listing Moderation</span>
            </Link>
            <button
              type="button"
              onClick={refetch}
              disabled={isLoading}
              className="btn-secondary"
              aria-label="Refresh admin dashboard"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="error" title="Could not load admin dashboard">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button type="button" onClick={refetch} className="text-xs font-semibold underline">
              Try again
            </button>
          </div>
        </Alert>
      )}

      {/* Database-backed statistics */}
      <AdminStats stats={stats} isLoading={isLoading} />

      {/* Recent Activity Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Registrations */}
        <section className="card p-5" aria-labelledby="recent-reg-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="recent-reg-heading" className="text-base font-semibold text-navy-900">
              Recent Registrations
            </h3>
            <Link to="/admin/users" className="text-xs font-semibold text-brand-700 hover:underline">
              Manage users
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : recentRegistrations.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No recent registrations"
              description="Newly registered students and owners will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentRegistrations.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.fullName || item.email}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.email} · {formatDateTime(item.createdAt || item.created_at)}
                    </p>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {item.role}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Owner Verification Submissions */}
        <section className="card p-5" aria-labelledby="recent-owners-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="recent-owners-heading" className="text-base font-semibold text-navy-900">
              Recent Owner Verifications
            </h3>
            <Link to="/admin/verifications" className="text-xs font-semibold text-brand-700 hover:underline">
              Review queue
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : recentOwnerSubmissions.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No pending submissions"
              description="Owner verification document submissions will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentOwnerSubmissions.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.ownerName || item.fullName || item.email}
                    </p>
                    <p className="text-xs text-slate-500">
                      Submitted: {formatDateTime(item.submittedAt || item.createdAt)}
                    </p>
                  </div>
                  <OwnerStatusBadge status={item.status || item.verificationStatus} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Hostel Submissions */}
        <section className="card p-5" aria-labelledby="recent-hostels-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="recent-hostels-heading" className="text-base font-semibold text-navy-900">
              Recent Hostel Submissions
            </h3>
            <Link to="/admin/moderation" className="text-xs font-semibold text-brand-700 hover:underline">
              Moderate listings
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : recentHostelSubmissions.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No recent hostel submissions"
              description="Hostel listings submitted for admin approval will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentHostelSubmissions.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {[item.area, item.city].filter(Boolean).join(', ')} ·{' '}
                      {formatDateTime(item.submittedAt || item.updatedAt)}
                    </p>
                  </div>
                  <OwnerStatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Reports */}
        <section className="card p-5" aria-labelledby="recent-reports-heading">
          <div className="mb-4 flex items-center justify-between">
            <h3 id="recent-reports-heading" className="text-base font-semibold text-navy-900">
              Recent Reports
            </h3>
            <Link to="/admin/reports" className="text-xs font-semibold text-brand-700 hover:underline">
              Manage reports
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : recentReports.length === 0 ? (
            <EmptyState
              icon={Flag}
              title="No recent reports"
              description="User reports and complaints will appear here for review."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentReports.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.category || 'Platform Report'}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {item.reason || item.description}
                    </p>
                  </div>
                  <OwnerStatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Moderation Activity */}
      <section className="card p-5" aria-labelledby="mod-activity-heading">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-navy-700" aria-hidden="true" />
            <h3 id="mod-activity-heading" className="text-base font-semibold text-navy-900">
              Recent Moderation Activity
            </h3>
          </div>
          <Link to="/admin/audit-logs" className="text-xs font-semibold text-brand-700 hover:underline">
            View full audit log
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : recentModerationActivity.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No moderation actions recorded yet"
            description="Verification approvals, listing decisions, and user actions will be logged here."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentModerationActivity.map((log) => (
              <li key={log.id} className="flex flex-col gap-1 py-2.5 text-xs first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-semibold text-navy-900">{log.action}</span>{' '}
                  <span className="text-slate-600">
                    — {log.targetType} ({log.reason || 'No reason noted'})
                  </span>
                </div>
                <span className="text-slate-400">
                  {log.adminName || log.admin?.fullName || 'Admin'} ·{' '}
                  {formatDateTime(log.createdAt || log.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
