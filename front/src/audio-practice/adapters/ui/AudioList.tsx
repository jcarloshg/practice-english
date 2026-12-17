import { Check, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useState } from 'react'
import { PlayAudioButton } from '../../../audio-management/adapters/ui/PlayAudioButton'
import type { Audio } from '../../domain/audio'
import { Card, Skeleton } from './Card'

/** True when the query (case-insensitive) is the id, part of the title, or part of the script. */
function matches(audio: Audio, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return audio.id === q || audio.name.toLowerCase().includes(q) || (audio.script ?? '').toLowerCase().includes(q)
}

export function AudioList({
  audios,
  loading = false,
  selectedId,
  onSelect,
}: {
  audios: Audio[]
  loading?: boolean
  selectedId?: string
  onSelect: (audio: Audio) => void
}) {
  const [query, setQuery] = useState('')
  const visible = audios.filter((audio) => matches(audio, query))

  return (
    <Card id="audios" title="Audios">
      <Label className="flex-col items-stretch">
        Search audios
        <span className="relative font-normal">
          <Search size={20} aria-hidden="true" className="absolute top-3 left-4 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, id or a word in the script"
            className="pl-12"
          />
        </span>
      </Label>

      {loading && (
        <div role="status" aria-label="Loading audios" className="flex flex-col gap-2">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )}
      {!loading && audios.length === 0 && (
        <p className="text-muted-foreground">Add an audio file to the library, then reload this page.</p>
      )}
      {!loading && audios.length > 0 && visible.length === 0 && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted-foreground">No audio matches “{query}”.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => setQuery('')}>
            Clear search
          </Button>
        </div>
      )}
      {visible.length > 0 && (
        <ul className="flex flex-col divide-y divide-border">
          {visible.map((audio) => {
            const selected = audio.id === selectedId
            return (
              <li key={audio.id} className="flex flex-wrap items-center gap-3 py-3">
                {audio.src && <PlayAudioButton name={audio.name} src={audio.src} />}
                <Button
                  type="button"
                  variant="outline"
                  aria-pressed={selected}
                  onClick={() => onSelect(audio)}
                  className={`h-auto min-w-0 flex-1 basis-64 justify-between gap-3 px-4 text-left font-normal whitespace-normal ${
                    selected ? 'border-primary bg-muted text-foreground hover:bg-muted' : 'border-transparent text-foreground'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold text-foreground">
                      {audio.name} <span className="font-normal text-muted-foreground">#{audio.id}</span>
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">{audio.script || 'No script yet'}</span>
                  </span>
                  {selected && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium">
                      <Check size={16} aria-hidden="true" /> Selected
                    </span>
                  )}
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
