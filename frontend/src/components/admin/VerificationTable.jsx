import { Ban, CheckCircle2, FileText, Info, ShieldCheck, XCircle } from 'lucide-react';
import AdminDataTable from './AdminDataTable';
import ApprovalActions from './ApprovalActions';
import OwnerStatusBadge from '../owner/OwnerStatusBadge';
import { formatDateTime } from '../../utils/formatters';

export default function VerificationTable({
  verifications = [],
  isLoading = false,
  isProcessing = false,
  onViewDocument,
  onDecision,
}) {
  const columns = [
    {
      key: 'owner',
      label: 'Owner',
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">
            {row.ownerName || row.owner?.fullName || row.fullName || 'Owner'}
          </p>
          <p className="text-xs text-slate-500">{row.email || row.owner?.email}</p>
        </div>
      ),
    },
    {
      key: 'documents',
      label: 'Private Documents',
      render: (row) => {
        const docs = Array.isArray(row.documents) ? row.documents : [];
        if (docs.length === 0) return <span className="text-xs text-slate-400">No files</span>;
        return (
          <div className="flex flex-col gap-1.5">
            {docs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onViewDocument(row.id, doc)}
                className="inline-flex w-fit items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{doc.fileName || doc.documentType || 'View Document'}</span>
              </button>
            ))}
          </div>
        );
      },
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-slate-600">
          {formatDateTime(row.submittedAt || row.submitted_at || row.createdAt)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <div className="space-y-1">
          <OwnerStatusBadge status={row.status || row.verificationStatus} />
          {(row.rejectionReason || row.rejection_reason) && (
            <p className="max-w-xs text-[11px] text-red-700">
              {row.rejectionReason || row.rejection_reason}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => {
        const status = String(row.status || row.verificationStatus || '').toUpperCase();
        const actions = [
          {
            key: 'VERIFIED',
            label: 'Approve',
            variant: 'approve',
            icon: CheckCircle2,
            disabled: status === 'VERIFIED',
          },
          {
            key: 'REJECTED',
            label: 'Reject',
            variant: 'danger',
            icon: XCircle,
            requireReason: true,
            confirmTitle: 'Reject Owner Verification?',
          },
          {
            key: 'REQUEST_INFO',
            label: 'Request Info',
            variant: 'secondary',
            icon: Info,
            requireReason: true,
            confirmTitle: 'Request Additional Documents',
          },
          {
            key: 'SUSPENDED',
            label: 'Suspend',
            variant: 'danger',
            icon: Ban,
            requireReason: true,
            confirmTitle: 'Suspend Owner Account?',
          },
        ];

        return (
          <ApprovalActions
            actions={actions}
            isProcessing={isProcessing}
            onDecision={(decision, reason) => onDecision(row.id, decision, reason)}
          />
        );
      },
    },
  ];

  return (
    <AdminDataTable
      columns={columns}
      rows={verifications}
      isLoading={isLoading}
      emptyIcon={ShieldCheck}
      emptyTitle="No verification requests"
      emptyDescription="Owner verification submissions matching this filter will appear here."
    />
  );
}
