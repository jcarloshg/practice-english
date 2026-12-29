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
const columns = helper.columns([
  helper.accessor('name', { id: 'name', sortFn: 'alphanumeric', filterFn: 'includesString' }),
  helper.accessor('median', { id: 'median', sortFn: 'basic', cell: (info) => format(info.getValue()) }),
  // A missing deviation is undefined here so that it always sorts last.
  helper.accessor((row) => row.std ?? undefined, { id: 'std', sortFn: 'basic', sortUndefined: 'last', cell: (info) => format(info.getValue() ?? null) }),
])

/**
 * Cell padding on desktop. The table has three equal thirds, the layout grid has three blocks of 4 columns with
 * 24px gutters: padding each third unevenly puts its content on the same edges as the card content above.
 */
const onGrid: Record<string, string> = {
  name: 'px-3 md:px-6 lg:pr-10',
  median: 'px-3 md:px-6 lg:px-8',
  std: 'px-3 md:px-6 lg:pl-10',
}

const sortIcons = { asc: ArrowUp, desc: ArrowDown, none: ChevronsUpDown }
const ariaSort = { asc: 'ascending', desc: 'descending', none: 'none' } as const

/**
 * The shadcn data table on a card: sort by any column, ten rows a page, optionally filter by name. The table runs edge to
 * edge in the card, so that its three equal columns take 4 of the 12 layout columns each.
 */
export function StatsTable({ id, title, column, rows, searchable = false }: { id: string; title: string; column: string; rows: Stats[]; searchable?: boolean }) {
  const table = useTable({ features, data: rows, columns })
  const titles: Record<string, string> = { name: column, median: messages.colMedian, std: messages.colStd }
  const pageCount = table.getPageCount()

  return (
    <section aria-labelledby={`${id}-heading`}>
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle>
            <h2 id={`${id}-heading`} className="text-xl">
              {title}
            </h2>
          </CardTitle>
        </CardHeader>
        {searchable && (
          <CardContent>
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
          </CardContent>
        )}
        <CardContent className="border-y px-0">
          <Table aria-labelledby={`${id}-heading`} className="table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((header) => {
                    const sorted = header.column.getIsSorted() || 'none'
                    const Icon = sortIcons[sorted]
                    const numeric = header.column.id !== 'name'
                    return (
                      <TableHead key={header.id} aria-sort={ariaSort[sorted]} className={`h-12 w-1/3 ${onGrid[header.column.id]} ${numeric ? 'text-right' : ''}`}>
                        <Button
                          type="button"
                          variant="ghost"
                          className={`h-11 gap-1 px-2 ${numeric ? '-mr-2' : '-ml-2'}`}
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
                <TableRow key={row.id} className="h-12">
                  {row.getAllCells().map((cell) =>
                    cell.column.id === 'name' ? (
                      <th key={cell.id} scope="row" className={`py-2 text-left font-medium break-words ${onGrid.name}`}>
                        <table.FlexRender cell={cell} />
                      </th>
                    ) : (
                      <TableCell key={cell.id} className={`text-right tabular-nums ${onGrid[cell.column.id]}`}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ),
                  )}
                </TableRow>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    {messages.noRows}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        {pageCount > 1 && (
          <CardFooter>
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
