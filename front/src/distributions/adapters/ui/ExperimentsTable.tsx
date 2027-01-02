import { createColumnHelper, sortFn_basic, useTable } from '@tanstack/react-table'
import { useMemo } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { DataTable } from './DataTable'
import { short, tiny } from './format'
import { features } from './tableFeatures'

interface Experiment {
  number: number
  successes: number
  /** Experiments with exactly k successes, up to this one. */
  hits: number
  /** Successes of all experiments, up to this one. */
  sum: number
}

const signed = (value: number) => `${value > 0 ? '+' : ''}${short(value)}`
const column = createColumnHelper<typeof features, Experiment>()

/** Every experiment, newest first. A row with exactly k successes is marked. */
export function ExperimentsTable({ history, n, k, probabilities, mean }: { history: ReadonlyArray<number>; n: number; k: number; probabilities: ReadonlyArray<number>; mean: number }) {
  // The running values follow the order of the experiments, not the order of the table.
  const data = useMemo(() => {
    const rows: Experiment[] = []
    for (const successes of history) {
      const previous = rows.at(-1)
      rows.push({ successes, number: rows.length + 1, hits: (previous?.hits ?? 0) + (successes === k ? 1 : 0), sum: (previous?.sum ?? 0) + successes })
    }
    return rows
  }, [history, k])

  const columns = useMemo(() => {
    const value = (id: string, header: string, get: (row: Experiment) => number, show: (value: number) => string = String) =>
      column.accessor(get, { id, header, sortFn: sortFn_basic, cell: (info) => show(info.getValue()) })
    return column.columns([
      column.display({
        id: 'select',
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all rows on this page"
            checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
          />
        ),
        cell: ({ row }) => <Checkbox aria-label={`Select experiment ${row.original.number}`} checked={row.getIsSelected()} onCheckedChange={(checked) => row.toggleSelected(!!checked)} />,
      }),
      column.accessor('number', { header: 'Experiment', sortFn: sortFn_basic, enableHiding: false }),
      value('successes', 'Successes (x)', (row) => row.successes),
      value('failures', 'Failures (n − x)', (row) => n - row.successes),
      value('share', `Share of ${n}`, (row) => row.successes / n, short),
      value('probability', 'P(X = x)', (row) => probabilities[row.successes], tiny),
      value('distance', 'x − mean', (row) => row.successes - mean, signed),
      value('matches', 'Equals k', (row) => Number(row.successes === k), (equal) => (equal ? '✓ Yes' : 'No')),
      value('hits', 'Times k so far', (row) => row.hits),
      value('hitShare', 'Share of k so far', (row) => row.hits / row.number, short),
      value('runningMean', 'Mean so far', (row) => row.sum / row.number, short),
    ])
  }, [n, k, probabilities, mean])

  const table = useTable({
    features,
    data,
    columns,
    // The number stays with its experiment when the table is sorted or paged.
    getRowId: (row) => String(row.number),
    initialState: { sorting: [{ id: 'number', desc: true }], pagination: { pageIndex: 0, pageSize: 10 } },
  })

  // A new run must not start with the rows that were selected before Clean.
  if (history.length === 0 && Object.keys(table.state.rowSelection).length > 0) table.resetRowSelection(true)

  return <DataTable table={table} label="All experiments" empty="No experiments yet." rowClassName={(row) => (row.successes === k ? 'bg-accent font-bold' : '')} />
}
