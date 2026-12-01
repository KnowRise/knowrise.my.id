'use client';

interface SpinnerProps {
  size?: number;
  label?: string;
  className?: string;
}

export default function Spinner({ size = 32, label, className = '' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 ${className}`}
    >
      <span
        className="inline-block animate-spin leading-none select-none"
        style={{ fontSize: size, lineHeight: 1 }}
        aria-hidden="true"
      >
        🌀
      </span>
      {label ? <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</span> : null}
      {!label ? <span className="sr-only">Loading</span> : null}
    </span>
  );
}
