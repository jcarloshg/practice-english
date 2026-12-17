import { TableCell, TableHead, TableRow } from '@/components/ui/table'
import { modelLabel, type SentenceSummary } from '../../domain/writing'
import { isPlainClick } from './is-plain-click'
import { messages } from './messages'
import { StatusBadge } from './StatusBadge'

const date = (iso: string) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })

/** One practiced sentence. The sentence cell holds the real link to its saved chat (CP-056, DS-012). */
export function SentenceRow({ sentence, onOpen }: { sentence: SentenceSummary; onOpen: (sessionId: number) => void }) {
  return (
    <TableRow>
      <TableHead scope="row" className="text-base font-normal whitespace-normal text-foreground">
        <a
          href={`/write/practice?session=${sentence.sessionId}`}
          onClick={(event) => {
            if (!isPlainClick(event)) return
            event.preventDefault()
            onOpen(sentence.sessionId)
          }}
          className="flex flex-col justify-center gap-1"
        >
          <span className="font-semibold break-words text-foreground">{sentence.text}</span>
          <span className="text-sm text-muted-foreground">{sentence.grammar}</span>
        </a>
      </TableHead>
      <TableCell>
        <StatusBadge status={sentence.status} />
      </TableCell>
      <TableCell className="text-right whitespace-nowrap">{sentence.bestScore === null ? messages.noScore : `${sentence.bestScore} / 100`}</TableCell>
      <TableCell className="text-right">{sentence.attemptsCount}</TableCell>
      <TableCell className="text-sm text-muted-foreground-foreground">{modelLabel(sentence.model)}</TableCell>
      <TableCell className="text-sm whitespace-nowrap text-muted-foreground-foreground">{date(sentence.createdAt)}</TableCell>
    </TableRow>
  )
}
