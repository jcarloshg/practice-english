import { useEffect, useRef } from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { short } from './format'

const SHOWN = 500

/** The latest experiments, oldest first. A row with exactly k successes is marked. */
export function ExperimentsTable({ history, n, k }: { history: ReadonlyArray<number>; n: number; k: number }) {
  const box = useRef<HTMLDivElement>(null)
  // Keep the newest experiment in view.
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [history.length])
  const first = Math.max(0, history.length - SHOWN)

  return (
    <div className="flex flex-col gap-2">
      <div ref={box} role="region" aria-label="All experiments" tabIndex={0} className="h-64 w-full overflow-auto rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_[data-slot=table-container]]:overflow-visible">
        <Table className="min-w-80 table-fixed">
          <TableCaption className="sr-only">All experiments</TableCaption>
          <TableHeader className="sticky top-0 bg-card">
            <TableRow>
              <TableHead scope="col">Experiment</TableHead>
              <TableHead scope="col">Successes</TableHead>
              <TableHead scope="col">Share of {n}</TableHead>
              <TableHead scope="col">Equals k</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {history.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="whitespace-normal text-muted-foreground">
                  No experiments yet.
                </TableCell>
              </TableRow>
            ) : (
              history.slice(first).map((successes, index) => (
                <TableRow key={first + index} className={successes === k ? 'bg-accent font-bold' : ''}>
                  <TableCell>{first + index + 1}</TableCell>
                  <TableCell>{successes}</TableCell>
                  <TableCell>{short(successes / n)}</TableCell>
                  <TableCell>{successes === k ? '✓ Yes' : 'No'}</TableCell>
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
