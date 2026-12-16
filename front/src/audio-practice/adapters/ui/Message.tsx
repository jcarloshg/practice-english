export function Message({ text, tone = 'error' }: { text: string; tone?: 'error' | 'info' }) {
  const error = tone === 'error'
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-lg border border-edge px-4 py-3 ${
        error ? 'bg-danger-bg text-danger-ink' : 'bg-info-bg text-info-ink'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d={error ? 'M12 8v5M12 16h.01' : 'M12 11v5M12 8h.01'} />
      </svg>
      <span>{text}</span>
    </p>
  )
}
