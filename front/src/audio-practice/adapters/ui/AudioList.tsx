import { Check } from 'lucide-react'
import type { Audio } from '../../domain/audio'
import { Card, Skeleton } from './Card'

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
  return (
    <Card id="audios" title="Audios">
      {loading && (
        <div role="status" aria-label="Loading audios" className="flex flex-col gap-2">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      )}
      {!loading && audios.length === 0 && (
        <p className="text-muted">Add an audio file to the library, then reload this page.</p>
      )}
      <ul className="flex flex-col gap-2">
        {audios.map((audio) => {
          const selected = audio.id === selectedId
          return (
            <li key={audio.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(audio)}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2 text-left font-medium ${
                  selected
                    ? 'border-primary bg-tint-primary text-primary-text'
                    : 'border-border bg-surface text-text hover:bg-bg active:bg-tint-info'
                }`}
              >
                <span>{audio.name}</span>
                {selected && (
                  <span className="inline-flex items-center gap-1 text-sm">
                    <Check size={16} aria-hidden="true" /> Selected
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
