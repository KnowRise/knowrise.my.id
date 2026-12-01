export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <span
          className="inline-block animate-spin leading-none select-none"
          style={{ fontSize: 48, lineHeight: 1 }}
          aria-hidden="true"
        >
          🌀
        </span>
        <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Loading…</span>
      </div>
    </div>
  );
}
