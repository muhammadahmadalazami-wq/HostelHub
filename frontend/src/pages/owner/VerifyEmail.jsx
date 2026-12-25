import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import AuthShell from '../../components/owner/AuthShell';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Alert from '../../components/common/Alert';
import authService from '../../services/authService';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [state, setState] = useState(token ? 'verifying' : 'missing');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;

    authService
      .verifyEmail(token)
      .then((res) => {
        if (!active) return;
        setState('success');
        setMessage(res?.message || 'Your email address has been verified successfully.');
      })
      .catch((err) => {
        if (!active) return;
        setState('error');
        setMessage(err?.message || 'This verification link is invalid or has expired.');
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <AuthShell
      title="Email Verification"
      subtitle="Confirming your HostelHub account email address."
    >
      {state === 'verifying' && <LoadingSpinner label="Verifying your email..." />}

      {state === 'success' && (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-slate-700">{message}</p>
          <Link to="/owner/login" className="btn-primary w-full">
            Continue to Owner Login
          </Link>
        </div>
      )}

      {(state === 'error' || state === 'missing') && (
        <div className="space-y-4">
          <Alert variant="error" title="Verification failed">
            <div className="flex items-start gap-2">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {state === 'missing'
                  ? 'No verification token was found in this link.'
                  : message}
              </span>
            </div>
          </Alert>
          <Link to="/owner/login" className="btn-secondary w-full">
            Return to Owner Login
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
