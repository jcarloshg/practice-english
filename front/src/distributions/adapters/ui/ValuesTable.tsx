import { createColumnHelper, sortFn_basic, useTable } from '@tanstack/react-table'
import { useMemo } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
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

/** One row for each k from 0 to the current one, newest first. The current row is marked. */
export function ValuesTable({ current, n, probabilities, mean }: { current: number; n: number; probabilities: ReadonlyArray<number>; mean: number }) {
  const data = useMemo(() => {
    // Summed from each side, so that a very small tail keeps its size. Rounding can pass 1 by a hair.
    const above = [...probabilities]
    for (let i = above.length - 2; i >= 0; i--) above[i] += above[i + 1]
    let below = 0
    return probabilities.slice(0, current + 1).map((probability, k): Value => ({ k, probability, atMost: Math.min(1, (below += probability)), atLeast: Math.min(1, above[k]) }))
  }, [current, probabilities])

  const columns = useMemo(() => {
    const value = (id: string, header: string, get: (row: Value) => number, show: (value: number) => string = String) =>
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
        cell: ({ row }) => <Checkbox aria-label={`Select k = ${row.original.k}`} checked={row.getIsSelected()} onCheckedChange={(checked) => row.toggleSelected(!!checked)} />,
      }),
      column.accessor('k', { header: 'k', sortFn: sortFn_basic, enableHiding: false }),
      value('failures', 'Failures (n − k)', (row) => n - row.k),
      value('probability', 'P(X = k)', (row) => row.probability, tiny),
      value('atMost', 'P(X ≤ k)', (row) => row.atMost, tiny),
      value('atLeast', 'P(X ≥ k)', (row) => row.atLeast, tiny),
      value('distance', 'k − mean', (row) => row.k - mean, signed),
    ])
  }, [n, mean])

  const table = useTable({
    features,
    data,
    columns,
    getRowId: (row) => String(row.k),
    initialState: { sorting: [{ id: 'k', desc: true }], pagination: { pageIndex: 0, pageSize: 10 } },
  })

  return <DataTable table={table} label="All values of k" empty="No values yet." rowClassName={(row) => (row.k === current ? 'bg-accent font-bold' : '')} />
}
