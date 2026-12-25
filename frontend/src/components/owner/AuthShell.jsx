import { Building2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Left branding panel */}
      <div className="hidden flex-col justify-between bg-navy-900 p-10 text-white lg:flex lg:w-[44%] xl:w-[40%]">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-bold leading-none">HostelHub</p>
            <p className="mt-1 text-xs text-navy-300">Islamabad & Rawalpindi</p>
          </div>
        </Link>

        <div className="space-y-6">
          <h2 className="text-3xl font-bold leading-tight text-white">
            Manage your student hostels with clarity and trust.
          </h2>
          <p className="text-sm leading-relaxed text-navy-200">
            Create draft listings, submit hostels for admin approval, keep room availability updated,
            and respond directly to student inquiries and physical visit requests.
          </p>

          <div className="space-y-3 rounded-xl border border-navy-800 bg-navy-950/50 p-4 text-xs text-navy-200">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
              <p>Owner verification and individual hostel approvals are strictly separate checks.</p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
              <p>Inquiry and physical visit requests only — no online payments or automatic bookings.</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-navy-400">
          HostelHub Owner Portal · Private verification documents are never publicly exposed.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold text-navy-900">HostelHub</span>
          </Link>

          <div className="card p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-navy-900">{title}</h1>
              {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
            </div>

            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
