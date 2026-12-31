import { Check, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Trial } from '../../domain/bernoulli'

// Green for success, red for failure. The icon and the word carry the same information without color.
const rowColor = {
  1: 'bg-[#DCFCE7] text-[#14532D] hover:bg-[#DCFCE7] dark:bg-[#052E16] dark:text-[#BBF7D0] dark:hover:bg-[#052E16]',
  0: 'bg-[#FEE2E2] text-[#7F1D1D] hover:bg-[#FEE2E2] dark:bg-[#450A0A] dark:text-[#FECACA] dark:hover:bg-[#450A0A]',
}

/** Every trial in the order it ran. It scrolls inside its own box, which the keyboard can reach. */
// Cut, not rounded, so a success never reads as equal to p.
const drawText = (draw: number) => (Math.floor(draw * 10000) / 10000).toFixed(4)

export function TrialsTable({ history }: { history: ReadonlyArray<Trial> }) {
  const box = useRef<HTMLDivElement>(null)
  // Keep the newest trial in view.
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [history.length])

  return (
    <div
      ref={box}
      role="region"
      aria-label="All trials"
      tabIndex={0}
      className="aspect-4/3 w-full overflow-auto rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_[data-slot=table-container]]:overflow-visible"
    >
      <Table className="min-w-80 table-fixed">
        <TableCaption className="sr-only">All trials</TableCaption>
        <TableHeader className="sticky top-0 bg-card">
          <TableRow>
            <TableHead scope="col">Trial</TableHead>
            <TableHead scope="col">X</TableHead>
            <TableHead scope="col" className="whitespace-normal">Random number</TableHead>
            <TableHead scope="col">Outcome</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="tabular-nums">
          {history.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="whitespace-normal text-muted-foreground">
                No trials yet.
              </TableCell>
            </TableRow>
          ) : (
            history.map(({ outcome, draw }, index) => (
              <TableRow key={index} className={`${rowColor[outcome]} ${index === history.length - 1 ? 'motion-safe:animate-[row-beat_500ms_ease-out]' : ''}`}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{outcome}</TableCell>
                <TableCell>{drawText(draw)}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-1">
                    {outcome === 1 ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
                    {outcome === 1 ? 'Success' : 'Failure'}
                  </span>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
