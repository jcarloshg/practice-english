import { messages } from './messages'

export function SentenceMessage({ text }: { text: string }) {
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-6">
      <p className="text-sm font-semibold text-muted">{messages.spanishSentence}</p>
      <p lang="es" className="text-lg leading-snug font-semibold break-words text-heading">
        {text}
      </p>
    </li>
  )
}
