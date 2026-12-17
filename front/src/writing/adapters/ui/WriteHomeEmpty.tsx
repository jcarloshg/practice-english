import { messages } from './messages'

/** Explains the page when nothing was practiced yet and points to the one primary action (UX-022). */
export function WriteHomeEmpty() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-xl leading-snug font-bold text-heading">{messages.homeEmptyTitle}</h2>
      <p className="max-w-2xl text-text">{messages.homeEmptyBody}</p>
    </div>
  )
}
