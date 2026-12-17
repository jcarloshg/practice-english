import { messages } from './messages'

/** Explains the page before any practice exists (UX-022). The grammar form sits right below it. */
export function WriteEmptyState() {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-xl leading-snug font-bold text-foreground">{messages.emptyTitle}</h2>
      <p className="max-w-2xl text-foreground">{messages.emptyBody}</p>
    </div>
  )
}
