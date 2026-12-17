import { CircleAlert, Info } from 'lucide-react'

export function Message({ text, tone = 'error' }: { text: string; tone?: 'error' | 'info' }) {
  const error = tone === 'error'
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 ${
        error ? 'border-error bg-error-bg text-error-text' : 'border-border bg-tint-info text-text'
      }`}
    >
      {error ? <CircleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0" /> : <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0" />}
      <span>{text}</span>
    </p>
  )
}
