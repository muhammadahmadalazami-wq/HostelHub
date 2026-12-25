import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import AuthShell from '../../components/owner/AuthShell';
import Alert from '../../components/common/Alert';
import PasswordInput from '../../components/common/PasswordInput';
import ownerService from '../../services/ownerService';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{10,16}$/;

const ownerRegisterSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, 'Full name must be at least 3 characters.')
      .max(100, 'Full name must not exceed 100 characters.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Please enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .min(1, 'Phone number is required.')
      .regex(PHONE_REGEX, 'Please enter a valid contact phone number (10–16 digits).'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .regex(
        PASSWORD_REGEX,
        'Password must include uppercase, lowercase, a number, and a special character.'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms and conditions to register.' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export default function OwnerRegister() {
  const [serverError, setServerError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const isSubmittingRef = useRef(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(ownerRegisterSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    },
    mode: 'onBlur',
  });

  const onSubmit = async (values) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setServerError('');

    try {
      await ownerService.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        acceptedTerms: values.acceptedTerms,
      });
      setRegisteredEmail(values.email.trim().toLowerCase());
    } catch (err) {
      if (err?.status === 409) {
        setError('email', {
          type: 'server',
          message: err.message || 'An account with this email address already exists.',
        });
      }
      if (Array.isArray(err?.errors)) {
        err.errors.forEach((fieldErr) => {
          if (fieldErr?.field && fieldErr?.message) {
            setError(fieldErr.field, { type: 'server', message: fieldErr.message });
          }
        });
      }
      setServerError(err?.message || 'Registration could not be completed. Please try again.');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  if (registeredEmail) {
    return (
      <AuthShell
        title="Verify your email"
        subtitle="Your hostel owner registration has been submitted."
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm leading-relaxed text-slate-700">
            We sent a verification link to{' '}
            <span className="font-semibold text-navy-900">{registeredEmail}</span>. Please verify your
            email address before logging into the Owner Portal.
          </p>
          <p className="text-xs text-slate-500">
            After logging in, you can submit your owner verification documents and start creating
            draft hostel listings.
          </p>
          <div className="pt-2">
            <Link to="/owner/login" className="btn-primary w-full">
              Proceed to Owner Login
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create Owner Account"
      subtitle="Register to list and manage your student hostels in Islamabad and Rawalpindi."
      footer={
        <>
          Already have an owner account?{' '}
          <Link to="/owner/login" className="font-semibold text-brand-700 hover:text-brand-800 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <Alert variant="error" title="Registration failed">
            {serverError}
          </Alert>
        )}

        <div>
          <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-slate-700">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="e.g., Ali Hassan"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'fullName-error' : undefined}
            className={`input-field ${errors.fullName ? 'input-error' : ''}`}
            {...register('fullName')}
          />
          {errors.fullName && (
            <p id="fullName-error" className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="owner@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : 'email-help'}
            className={`input-field ${errors.email ? 'input-error' : ''}`}
            {...register('email')}
          />
          {errors.email ? (
            <p id="email-error" className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.email.message}
            </p>
          ) : (
            <p id="email-help" className="mt-1 text-xs text-slate-500">
              Used as your unique login identifier and for email verification.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-700">
            Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+92 300 1234567"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'phone-error' : 'phone-help'}
            className={`input-field ${errors.phone ? 'input-error' : ''}`}
            {...register('phone')}
          />
          {errors.phone ? (
            <p id="phone-error" className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.phone.message}
            </p>
          ) : (
            <p id="phone-help" className="mt-1 text-xs text-slate-500">
              Contact number only — not used to sign in.
            </p>
          )}
        </div>

        <PasswordInput
          id="password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          error={errors.password?.message}
          helperText="Min 8 chars with uppercase, lowercase, number, and symbol."
          {...register('password')}
        />

        <PasswordInput
          id="confirmPassword"
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div>
          <label className="flex items-start gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
              aria-invalid={Boolean(errors.acceptedTerms)}
              {...register('acceptedTerms')}
            />
            <span className="leading-snug">
              I agree to HostelHub&apos;s terms and conditions and understand that hostel listings require
              separate admin approval before becoming public.
            </span>
          </label>
          {errors.acceptedTerms && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.acceptedTerms.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{isSubmitting ? 'Creating account...' : 'Register as Hostel Owner'}</span>
        </button>
      </form>
    </AuthShell>
  );
}
