export default function LoadingSpinner({ label = 'Loading...', size = 'md', fullScreen = false }) {
  const sizeClass = {
    sm: 'h-4 w-4 border-2',
    md: 'h-7 w-7 border-2',
    lg: 'h-10 w-10 border-[3px]',
  }[size] || 'h-7 w-7 border-2';

  const content = (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <div
        className={`${sizeClass} animate-spin rounded-full border-slate-200 border-t-brand-700`}
        aria-hidden="true"
      />
      {label && <p className="text-sm font-medium text-slate-600">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        {content}
      </div>
    );
  }

  return content;
}
