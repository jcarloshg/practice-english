import { Check, Search } from 'lucide-react'
import { useState } from 'react'
import { PlayAudioButton } from '../../../audio-management/adapters/ui/PlayAudioButton'
import type { Audio } from '../../domain/audio'
import { Card, Skeleton } from './Card'

const secondary = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 font-semibold text-text hover:bg-bg active:bg-tint-info'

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
      <label className="flex flex-col gap-2 font-medium text-heading">
        Search audios
        <span className="relative">
          <Search size={20} aria-hidden="true" className="absolute top-3 left-4 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, id or a word in the script"
            className="min-h-11 w-full rounded-xl border border-border bg-bg py-2 pr-4 pl-12 font-normal text-text"
          />
        </span>
      </label>

      {loading && (
        <div role="status" aria-label="Loading audios" className="flex flex-col gap-2">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )}
      {!loading && audios.length === 0 && (
        <p className="text-muted">Add an audio file to the library, then reload this page.</p>
      )}
      {!loading && audios.length > 0 && visible.length === 0 && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-muted">No audio matches “{query}”.</p>
          <button type="button" onClick={() => setQuery('')} className={secondary}>
            Clear search
          </button>
        </div>
      )}
      {visible.length > 0 && (
        <ul className="flex flex-col divide-y divide-border">
          {visible.map((audio) => {
            const selected = audio.id === selectedId
            return (
              <li key={audio.id} className="flex flex-wrap items-center gap-3 py-3">
                {audio.src && <PlayAudioButton name={audio.name} src={audio.src} />}
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(audio)}
                  className={`flex min-h-11 min-w-0 flex-1 basis-64 items-center justify-between gap-3 rounded-xl border px-4 py-2 text-left ${
                    selected
                      ? 'border-primary bg-tint-primary text-primary-text'
                      : 'border-transparent text-text hover:bg-bg active:bg-tint-info'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold text-heading">
                      {audio.name} <span className="font-normal text-muted">#{audio.id}</span>
                    </span>
                    <span className="block truncate text-sm text-muted">{audio.script || 'No script yet'}</span>
                  </span>
                  {selected && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium">
                      <Check size={16} aria-hidden="true" /> Selected
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
