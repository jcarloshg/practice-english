import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { SentenceSummary } from '../../domain/writing'
import { messages } from './messages'
import { SentenceRow } from './SentenceRow'

/** The practiced sentences as a table, like the audios list: text and labels left, numbers right (CP-056). */
export function SentenceList({ sentences, onOpen }: { sentences: SentenceSummary[]; onOpen: (sessionId: number) => void }) {
  return (
    <Table className="min-w-[720px]">
      <TableCaption className="sr-only">{messages.listLabel(sentences.length)}</TableCaption>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead scope="col">{messages.colSentence}</TableHead>
          <TableHead scope="col">{messages.colStatus}</TableHead>
          <TableHead scope="col" className="text-right">{messages.colBest}</TableHead>
          <TableHead scope="col" className="text-right">{messages.colAttempts}</TableHead>
          <TableHead scope="col">{messages.colModel}</TableHead>
          <TableHead scope="col">{messages.colDate}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sentences.map((sentence) => (
          <SentenceRow key={sentence.id} sentence={sentence} onOpen={onOpen} />
        ))}
      </TableBody>
    </Table>
  )
}
