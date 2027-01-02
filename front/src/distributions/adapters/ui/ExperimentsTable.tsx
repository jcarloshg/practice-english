import { useEffect, useRef } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { short, tiny } from './format'

const SHOWN = 500

const signed = (value: number) => `${value > 0 ? '+' : ''}${short(value)}`
const COLUMNS = 10

/** The latest experiments, oldest first. A row with exactly k successes is marked. */
export function ExperimentsTable({ history, n, k, probabilities, mean }: { history: ReadonlyArray<number>; n: number; k: number; probabilities: ReadonlyArray<number>; mean: number }) {
  const box = useRef<HTMLDivElement>(null)
  // Keep the newest experiment in view.
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [history.length])
  const first = Math.max(0, history.length - SHOWN)
  // The running values count every experiment, also those that are no longer shown.
  const rows: { successes: number; number: number; hits: number; sum: number }[] = []
  for (const successes of history) {
    const previous = rows.at(-1)
    rows.push({ successes, number: rows.length + 1, hits: (previous?.hits ?? 0) + (successes === k ? 1 : 0), sum: (previous?.sum ?? 0) + successes })
  }

  return (
    <div className="flex flex-col gap-2">
      <div ref={box} role="region" aria-label="All experiments" tabIndex={0} className="h-64 w-full overflow-auto rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_[data-slot=table-container]]:overflow-visible">
        <Table className="min-w-240 table-fixed [&_th]:whitespace-normal">
          <TableCaption className="sr-only">All experiments</TableCaption>
          <TableHeader className="sticky top-0 bg-card">
            <TableRow>
              <TableHead scope="col">Experiment</TableHead>
              <TableHead scope="col">Successes (x)</TableHead>
              <TableHead scope="col">Failures (n − x)</TableHead>
              <TableHead scope="col">Share of {n}</TableHead>
              <TableHead scope="col">P(X = x)</TableHead>
              <TableHead scope="col">x − mean</TableHead>
              <TableHead scope="col">Equals k</TableHead>
              <TableHead scope="col">Times k so far</TableHead>
              <TableHead scope="col">Share of k so far</TableHead>
              <TableHead scope="col">Mean so far</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {history.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS} className="whitespace-normal text-muted-foreground">
                  No experiments yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.slice(first).map(({ successes, number, hits, sum }) => (
                <TableRow key={number} className={successes === k ? 'bg-accent font-bold' : ''}>
                  <TableCell>{number}</TableCell>
                  <TableCell>{successes}</TableCell>
                  <TableCell>{n - successes}</TableCell>
                  <TableCell>{short(successes / n)}</TableCell>
                  <TableCell>{tiny(probabilities[successes])}</TableCell>
                  <TableCell>{signed(successes - mean)}</TableCell>
                  <TableCell>{successes === k ? '✓ Yes' : 'No'}</TableCell>
                  <TableCell>{hits}</TableCell>
                  <TableCell>{short(hits / number)}</TableCell>
                  <TableCell>{short(sum / number)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {first > 0 && <p className="text-sm text-muted-foreground">Showing the latest {SHOWN} experiments.</p>}
    </div>
  )
}
