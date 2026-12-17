import { Search } from 'lucide-react'
import { hasFilters, noFilters, type SentenceFilters as Filters, type SentenceStatus } from '../../domain/writing'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { messages } from './messages'

const label = 'flex-col items-stretch'

/** Search, status and model filters, applied as you type or choose (CP-055: labels above the fields). */
export function SentenceFilters({
  filters,
  models,
  shown,
  total,
  onChange,
}: {
  filters: Filters
  models: string[]
  shown: number
  total: number
  onChange: (filters: Filters) => void
}) {
  return (
    <form role="search" aria-label={messages.filtersLabel} onSubmit={(event) => event.preventDefault()} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <Label className={label}>
          {messages.searchLabel}
          <span className="relative font-normal">
            <Search size={20} aria-hidden="true" className="absolute top-3 left-4 text-muted-foreground" />
            <Input
              type="search"
              value={filters.query}
              onChange={(event) => onChange({ ...filters, query: event.target.value })}
              placeholder={messages.searchPlaceholder}
              className="pl-12"
            />
          </span>
        </Label>
        <Label className={label}>
          {messages.statusFilter}
          <NativeSelect value={filters.status} onChange={(event) => onChange({ ...filters, status: event.target.value as SentenceStatus | 'all' })}>
            <NativeSelectOption value="all">{messages.allOption}</NativeSelectOption>
            <NativeSelectOption value="passed">{messages.statusPassed}</NativeSelectOption>
            <NativeSelectOption value="pending">{messages.statusPending}</NativeSelectOption>
          </NativeSelect>
        </Label>
        <Label className={label}>
          {messages.modelFilter}
          <NativeSelect value={filters.model} onChange={(event) => onChange({ ...filters, model: event.target.value })}>
            <NativeSelectOption value="all">{messages.allOption}</NativeSelectOption>
            {models.map((model) => (
              <NativeSelectOption key={model} value={model}>
                {model}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {messages.resultsCount(shown, total)}
        </p>
        {hasFilters(filters) && (
          <Button variant="outline" type="button" onClick={() => onChange(noFilters)}>
            {messages.clearFilters}
          </Button>
        )}
      </div>
    </form>
  )
}
