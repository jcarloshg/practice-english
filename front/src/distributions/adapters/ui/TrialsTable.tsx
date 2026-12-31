import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

/** Every trial in the order it ran. It scrolls inside its own box, which the keyboard can reach. */
export function TrialsTable({ outcomes }: { outcomes: ReadonlyArray<0 | 1> }) {
  return (
    <div
      role="region"
      aria-label="All trials"
      tabIndex={0}
      className="h-64 overflow-y-auto rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_[data-slot=table-container]]:overflow-visible"
    >
      <Table className="table-fixed">
        <TableCaption className="sr-only">All trials</TableCaption>
        <TableHeader className="sticky top-0 bg-card">
          <TableRow>
            <TableHead scope="col">Trial</TableHead>
            <TableHead scope="col">X</TableHead>
            <TableHead scope="col">Outcome</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="tabular-nums">
          {outcomes.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="whitespace-normal text-muted-foreground">
                No trials yet.
              </TableCell>
            </TableRow>
          ) : (
            outcomes.map((outcome, index) => (
              <TableRow key={index}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{outcome}</TableCell>
                <TableCell>{outcome === 1 ? 'Success' : 'Failure'}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
