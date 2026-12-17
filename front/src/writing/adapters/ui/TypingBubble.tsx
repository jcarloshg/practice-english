import { messages } from './messages'

/** A tutor bubble shown while the AI works. The words carry the meaning; the dots only move without reduced motion. */
export function TypingBubble() {
  return (
    <div role="status" className="flex w-fit max-w-[85%] flex-col gap-2 self-start rounded-lg rounded-bl-none bg-muted p-4 text-foreground">
      <p className="text-sm font-semibold text-muted-foreground">{messages.tutor}</p>
      <p className="flex items-center gap-2 font-semibold text-foreground">
        {messages.tutorWriting}
        <span aria-hidden="true" className="flex gap-1">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2 rounded-full bg-muted motion-safe:animate-pulse" style={{ animationDelay: `${dot * 200}ms` }} />
          ))}
        </span>
      </p>
      <p className="text-sm text-muted-foreground">{messages.waiting}</p>
    </div>
  )
}
