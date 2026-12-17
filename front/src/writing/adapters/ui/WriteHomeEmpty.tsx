import { messages } from './messages'

/** Explains the page when nothing was practiced yet and points to the one primary action (UX-022). */
export function WriteHomeEmpty() {
  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card text-card-foreground shadow-sm p-6">
      <h2 className="text-xl leading-snug font-bold text-foreground">{messages.homeEmptyTitle}</h2>
      <p className="max-w-2xl text-foreground">{messages.homeEmptyBody}</p>
    </div>
  )
}
