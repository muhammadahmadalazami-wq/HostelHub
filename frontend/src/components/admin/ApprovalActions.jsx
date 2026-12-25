import { useState } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Reusable moderation decision bar with mandatory reason dialog
 * for destructive/negative actions (reject, suspend, request info).
 */
export default function ApprovalActions({ actions = [], isProcessing = false, onDecision }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const openOrExecute = async (action) => {
    setError('');
    if (action.requireReason) {
      setPendingAction(action);
      setReason('');
      return;
    }
    await onDecision(action.key, '');
  };

  const confirmWithReason = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('A clear reason is required for this moderation decision (recorded in the audit log).');
      return;
    }
    await onDecision(pendingAction.key, reason.trim());
    setPendingAction(null);
    setReason('');
    setError('');
  };

  const getButtonClass = (variant) => {
    if (variant === 'approve') {
      return 'inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60';
    }
    if (variant === 'danger') {
      return 'inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60';
    }
    return 'btn-secondary py-1.5 text-xs';
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <button
            key={action.key}
            type="button"
            disabled={isProcessing || action.disabled}
            onClick={() => openOrExecute(action)}
            className={getButtonClass(action.variant)}
          >
            {action.icon && <action.icon className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      {pendingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="decision-modal-title"
        >
          <form
            onSubmit={confirmWithReason}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <h3 id="decision-modal-title" className="text-lg font-bold text-navy-900">
              {pendingAction.confirmTitle || pendingAction.label}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {pendingAction.confirmDescription ||
                'Provide a clear reason. This decision and reason will be saved in the audit log.'}
            </p>

            <div className="mt-4">
              <label htmlFor="decision-reason" className="mb-1.5 block text-sm font-medium text-slate-700">
                Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                id="decision-reason"
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setError('');
                }}
                placeholder="Explain why this decision is being taken..."
                className={`input-field text-sm ${error ? 'input-error' : ''}`}
              />
              {error && (
                <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setPendingAction(null);
                  setReason('');
                  setError('');
                }}
                className="btn-secondary py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className={getButtonClass(pendingAction.variant)}
              >
                {isProcessing && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                <span>Confirm {pendingAction.label}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
