import type { ReactTable, RowData } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronsUpDown, Settings2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { ReactNode } from 'react'
import type { features } from './tableFeatures'

const PAGE_SIZES = [10, 20, 50, 100]
const SORTED = { asc: ['ascending', ArrowUp], desc: ['descending', ArrowDown] } as const

/**
 * The shadcn data table without its search bar: sortable headers, a menu to hide columns,
 * pagination and clickable rows. The columns, the data and the selection belong to the caller.
 */
export function DataTable<TData extends RowData>({ table, label, empty, rowClassName, onRowClick, totals }: { table: ReactTable<typeof features, TData>; label: string; empty: string; rowClassName: (row: TData) => string; onRowClick: (row: TData) => void; totals?: Record<string, ReactNode> }) {
  const rows = table.getRowModel().rows
  const { pageIndex, pageSize } = table.state.pagination
  const pages = Math.max(1, table.getPageCount())
  const total = table.getPrePaginatedRowModel().rows.length

  return (
    <div className="flex flex-col gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" className="h-11 self-end">
            <Settings2 aria-hidden="true" />
            Columns
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Show columns</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {table
            .getAllLeafColumns()
            .filter((column) => column.getCanHide())
            .map((column) => (
              // The menu stays open, so several columns can be switched at once.
              <DropdownMenuCheckboxItem key={column.id} className="min-h-11" checked={column.getIsVisible()} onCheckedChange={(value) => column.toggleVisibility(!!value)} onSelect={(event) => event.preventDefault()}>
                {String(column.columnDef.header)}
              </DropdownMenuCheckboxItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <div role="region" aria-label={label} tabIndex={0} className="max-h-96 w-full overflow-auto rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_[data-slot=table-container]]:overflow-visible">
        {/* As wide as the card: the columns share it and their text wraps. */}
        <Table className="table-fixed [&_td]:px-1 [&_td]:break-words [&_td]:whitespace-normal [&_th]:px-1 [&_th]:break-words [&_th]:whitespace-normal">
          <TableCaption className="sr-only">{label}</TableCaption>
          {/* The header and the total stay in view while the rows scroll. */}
          <TableHeader className="sticky top-0 z-10 bg-card">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const { column } = header
                  if (!column.getCanSort())
                    return (
                      <TableHead key={header.id} scope="col" className={column.id === 'select' ? 'w-11' : ''}>
                        <table.FlexRender header={header} />
                      </TableHead>
                    )
                  const direction = column.getIsSorted()
                  const [order, Icon] = direction ? SORTED[direction] : (['none', ChevronsUpDown] as const)
                  return (
                    <TableHead key={header.id} scope="col" aria-sort={order}>
                      <Button type="button" variant="ghost" className="h-auto min-h-11 w-full flex-wrap justify-start gap-1 px-0 text-left break-words whitespace-normal" onClick={() => column.toggleSorting(direction === 'asc')}>
                        <table.FlexRender header={header} />
                        <Icon aria-hidden="true" />
                      </Button>
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="tabular-nums">
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={table.getVisibleLeafColumns().length} className="h-12 text-muted-foreground">
                  {empty}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                // The click is a shortcut: the control inside the row does the same for the keyboard.
                <TableRow key={row.id} onClick={() => onRowClick(row.original)} className={`h-12 cursor-pointer ${rowClassName(row.original)}`}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
          {totals && (
            <TableFooter className="sticky bottom-0 bg-muted font-bold tabular-nums">
              <TableRow className="h-12">
                {table.getVisibleLeafColumns().map((column) => (
                  <TableCell key={column.id}>{totals[column.id]}</TableCell>
                ))}
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
        <p className="text-muted-foreground">
          {total} {total === 1 ? 'row' : 'rows'}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2">
            Rows per page
            <NativeSelect className="h-11" value={pageSize} onChange={(event) => table.setPageSize(Number(event.target.value))}>
              {PAGE_SIZES.map((size) => (
                <NativeSelectOption key={size} value={size}>
                  {size}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
          <span>
            Page {pageIndex + 1} of {pages}
          </span>
          <div className="flex gap-2">
            {(
              [
                ['First page', ChevronsLeft, table.getCanPreviousPage(), () => table.setPageIndex(0)],
                ['Previous page', ChevronLeft, table.getCanPreviousPage(), () => table.previousPage()],
                ['Next page', ChevronRight, table.getCanNextPage(), () => table.nextPage()],
                ['Last page', ChevronsRight, table.getCanNextPage(), () => table.setPageIndex(pages - 1)],
              ] as const
            ).map(([name, Icon, possible, go]) => (
              <Button key={name} type="button" variant="outline" size="icon" className="size-11" aria-label={name} disabled={!possible} onClick={go}>
                <Icon aria-hidden="true" />
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
