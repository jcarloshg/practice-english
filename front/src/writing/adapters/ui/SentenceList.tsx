import type { SentenceSummary } from '../../domain/writing'
import { messages } from './messages'
import { SentenceRow } from './SentenceRow'

export function SentenceList({ sentences, onOpen }: { sentences: SentenceSummary[]; onOpen: (sessionId: number) => void }) {
  return (
    <ul aria-label={messages.listLabel(sentences.length)} className="flex flex-col gap-4">
      {sentences.map((sentence) => (
        <SentenceRow key={sentence.id} sentence={sentence} onOpen={onOpen} />
      ))}
    </ul>
  )
}
