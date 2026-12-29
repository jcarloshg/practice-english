import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Stats } from '../../domain/model-analysis'
import { format } from './format'
import { messages } from './messages'

const features = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
})

const helper = createColumnHelper<typeof features, Stats>()
const name = helper.accessor('name', { id: 'name', sortFn: 'alphanumeric', filterFn: 'includesString' })
// An analysis saved before the count existed, or sent by an older API, has none.
const count = helper.accessor((row) => row.count ?? undefined, { id: 'count', sortFn: 'basic', sortUndefined: 'last', cell: (info) => info.getValue() ?? messages.noValue })
const figures = [
  helper.accessor('median', { id: 'median', sortFn: 'basic', cell: (info) => format(info.getValue()) }),
  // A missing deviation is undefined here so that it always sorts last.
  helper.accessor((row) => row.std ?? undefined, { id: 'std', sortFn: 'basic', sortUndefined: 'last', cell: (info) => format(info.getValue() ?? null) }),
]
const columns = helper.columns([name, ...figures])
const columnsWithCount = helper.columns([name, count, ...figures])

/** The same padding on header and body cells, so that each column keeps one edge. */
const cellPadding = 'px-3 sm:px-4'

const sortIcons = { asc: ArrowUp, desc: ArrowDown, none: ChevronsUpDown }
const ariaSort = { asc: 'ascending', desc: 'descending', none: 'none' } as const

/**
 * The shadcn data table on a card: sort by any column, ten rows a page, optionally filter by name. As in the shadcn docs
 * the table has its own rounded frame. The header is the darkest band and every other row is tinted.
 */
export function StatsTable({ id, title, column, rows, searchable = false, withCount = false }: { id: string; title: string; column: string; rows: Stats[]; searchable?: boolean; withCount?: boolean }) {
  const shown = withCount ? columnsWithCount : columns
  const table = useTable({ features, data: rows, columns: shown })
  const width = withCount ? 'w-1/4' : 'w-1/3'
  const titles: Record<string, string> = { name: column, median: messages.colMedian, std: messages.colStd, count: messages.colItems }
  const pageCount = table.getPageCount()

  return (
    <section aria-labelledby={`${id}-heading`}>
      <Card className="h-full shadow-none">
        <CardHeader>
          <CardTitle>
            <h2 id={`${id}-heading`} className="text-xl">
              {title}
            </h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-4 sm:px-6">
          {searchable && (
            <div className="flex max-w-xs flex-col gap-2">
              <Label htmlFor={`${id}-filter`}>{messages.filter(column)}</Label>
              <Input
                id={`${id}-filter`}
                type="search"
                className="h-11"
                value={(table.getColumn('name')?.getFilterValue() as string | undefined) ?? ''}
                onChange={(event) => table.getColumn('name')?.setFilterValue(event.target.value)}
              />
            </div>
          )}
          <div className="overflow-hidden rounded-lg border">
            <Table aria-labelledby={`${id}-heading`} className="table-fixed">
              <TableHeader className="bg-foreground/10">
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id} className="hover:bg-transparent">
                    {group.headers.map((header) => {
                      const sorted = header.column.getIsSorted() || 'none'
                      const Icon = sortIcons[sorted]
                      const numeric = header.column.id !== 'name'
                      return (
                        <TableHead key={header.id} aria-sort={ariaSort[sorted]} className={`h-14 ${width} ${cellPadding} ${numeric ? 'text-right' : ''}`}>
                          <Button
                            type="button"
                            variant="ghost"
                            className={`h-11 gap-1 px-2 font-semibold ${numeric ? '-mr-2 flex-row-reverse' : '-ml-2'}`}
                            onClick={() => header.column.toggleSorting(sorted === 'asc')}
                          >
                            {titles[header.column.id]}
                            <Icon aria-hidden="true" />
                          </Button>
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="h-12 border-0 even:bg-muted hover:bg-foreground/5">
                    {row.getAllCells().map((cell) =>
                      cell.column.id === 'name' ? (
                        <th key={cell.id} scope="row" className={`py-3 text-left font-medium break-words ${cellPadding}`}>
                          <table.FlexRender cell={cell} />
                        </th>
                      ) : (
                        <TableCell key={cell.id} className={`py-3 text-right tabular-nums ${cellPadding}`}>
                          <table.FlexRender cell={cell} />
                        </TableCell>
                      ),
                    )}
                  </TableRow>
                ))}
                {table.getRowModel().rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={shown.length} className="h-24 text-center text-muted-foreground">
                      {messages.noRows}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        {pageCount > 1 && (
          <CardFooter className="px-4 sm:px-6">
            <nav aria-label={messages.pages(title)} className="flex w-full items-center justify-end gap-2">
              <p role="status" className="mr-auto text-sm text-muted-foreground">
                {messages.pageOf(table.state.pagination.pageIndex + 1, pageCount)}
              </p>
              <Button type="button" variant="outline" className="h-11" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                {messages.previous}
              </Button>
              <Button type="button" variant="outline" className="h-11" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                {messages.next}
              </Button>
            </nav>
          </CardFooter>
        )}
      </Card>
    </section>
  )
}
