import { messages } from './messages'

/** A tutor bubble shown while the AI works. The words carry the meaning; the dots only move without reduced motion. */
export function TypingBubble() {
  return (
    <div role="status" className="flex w-fit max-w-[85%] flex-col gap-2 self-start rounded-2xl rounded-tl-sm border border-border bg-surface p-4 text-text">
      <p className="text-sm font-semibold text-muted">{messages.tutor}</p>
      <p className="flex items-center gap-2 font-semibold text-heading">
        {messages.tutorWriting}
        <span aria-hidden="true" className="flex gap-1">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2 rounded-full bg-muted motion-safe:animate-pulse" style={{ animationDelay: `${dot * 200}ms` }} />
          ))}
        </span>
      </p>
      <p className="text-sm text-muted">{messages.waiting}</p>
    </div>
  )
}
