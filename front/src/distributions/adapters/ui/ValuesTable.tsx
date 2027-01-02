import { createColumnHelper, sortFn_basic, useTable } from '@tanstack/react-table'
import { useMemo } from 'react'
import { tails } from '../../domain/binomial'
import { DataTable } from './DataTable'
import { short, tiny } from './format'
import { features } from './tableFeatures'

interface Value {
  k: number
  probability: number
  atMost: number
  atLeast: number
}

const signed = (value: number) => `${value > 0 ? '+' : ''}${short(value)}`
const column = createColumnHelper<typeof features, Value>()

/** One row for each k from 0 to the current one, newest first. Selecting a row shows its k on the whole page. */
export function ValuesTable({ current, selected, onSelect, n, probabilities, mean }: { current: number; selected: number; onSelect: (k: number) => void; n: number; probabilities: ReadonlyArray<number>; mean: number }) {
  const data = useMemo(() => probabilities.slice(0, current + 1).map((probability, k): Value => ({ k, probability, ...tails(probabilities, k) })), [current, probabilities])

  const columns = useMemo(() => {
    const value = (id: string, header: string, get: (row: Value) => number, show: (value: number) => string = String) =>
      column.accessor(get, { id, header, sortFn: sortFn_basic, cell: (info) => show(info.getValue()) })
    return column.columns([
      column.display({
        id: 'select',
        enableSorting: false,
        enableHiding: false,
        header: () => <span className="sr-only">Show</span>,
        cell: ({ row }) => <input type="radio" name="binomial-row" className="size-4 accent-foreground" aria-label={`Show k = ${row.original.k}`} checked={row.original.k === selected} onChange={() => onSelect(row.original.k)} />,
      }),
      column.accessor('k', { header: 'k', sortFn: sortFn_basic, enableHiding: false }),
      value('failures', 'Failures (n − k)', (row) => n - row.k),
      value('probability', 'P(X = k)', (row) => row.probability, tiny),
      value('atMost', 'P(X ≤ k)', (row) => row.atMost, tiny),
      value('atLeast', 'P(X ≥ k)', (row) => row.atLeast, tiny),
      value('distance', 'k − mean', (row) => row.k - mean, signed),
    ])
  }, [n, mean, selected, onSelect])

  const table = useTable({
    features,
    data,
    columns,
    getRowId: (row) => String(row.k),
    initialState: { sorting: [{ id: 'k', desc: true }], pagination: { pageIndex: 0, pageSize: 10 } },
  })

  return <DataTable table={table} label="All values of k" empty="No values yet." rowClassName={(row) => (row.k === selected ? 'bg-accent font-bold' : '')} onRowClick={(row) => onSelect(row.k)} />
}
