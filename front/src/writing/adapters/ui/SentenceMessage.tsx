import { ChatBubble } from './ChatBubble'
import { messages } from './messages'

/** An earlier Spanish sentence, as a tutor message. */
export function SentenceMessage({ text }: { text: string }) {
  return (
    <ChatBubble side="tutor" label={messages.tutor}>
      <p className="text-sm font-semibold text-muted">{messages.spanishSentence}</p>
      <p lang="es" className="text-lg leading-snug font-semibold break-words text-heading">
        {text}
      </p>
    </ChatBubble>
  )
}
