import { Building2, Shield, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Minimal entry portal for HostelHub (Islamabad & Rawalpindi).
 * Does not duplicate Member 1's Student Discovery experience.
 */
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold leading-none text-navy-900">HostelHub</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Islamabad & Rawalpindi</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/owner/login" className="text-sm font-semibold text-slate-700 hover:text-brand-700">
              Owner Login
            </Link>
            <Link to="/owner/register" className="btn-primary py-2">
              Register as Owner
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            Student Hostel Discovery & Management Platform
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            HostelHub Owner & Administration Portal
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Connecting students with verified hostels near campuses in Islamabad and Rawalpindi.
            Inquiry and physical visit requests only — no online payments or automatic bookings.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="card flex flex-col justify-between p-6">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-navy-900">Hostel Owner Portal</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Register, verify your account, save draft listings, submit hostels for admin
                approval, manage rooms, and respond to student inquiries and visit requests.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/owner/login" className="btn-primary">
                <span>Owner Sign In</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/owner/register" className="btn-secondary">
                Create Account
              </Link>
            </div>
          </div>

          <div className="card flex flex-col justify-between p-6">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <Shield className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-navy-900">Administration Portal</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Restricted to authorized administrators for owner verification, listing moderation,
                review/report handling, catalog management, and audit logs.
              </p>
            </div>
            <div className="mt-6">
              <Link to="/admin/login" className="btn-secondary">
                <span>Admin Sign In</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
