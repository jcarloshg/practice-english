import { PARTS_OF_SPEECH, type PartKey } from '../../domain/parts-of-speech'
import { messages } from './messages'
import { PartOfSpeechCard } from './PartOfSpeechCard'

/** The nine cards: choosing one starts a practice for that part. An auto-fit grid, equal cards (CP-014, CP-063). */
export function PartsOfSpeechCards({ onOpen }: { onOpen: (key: PartKey) => void }) {
  return (
    <section aria-labelledby="parts-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 id="parts-heading" className="text-xl leading-snug font-bold text-foreground">
          {messages.partsTitle}
        </h2>
        <p className="text-muted-foreground">{messages.partsSubtitle}</p>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-6">
        {PARTS_OF_SPEECH.map((part) => (
          <li key={part.key}>
            <PartOfSpeechCard part={part} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </section>
  )
}
