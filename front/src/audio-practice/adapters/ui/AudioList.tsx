import type { Audio } from '../../domain/audio'

export function AudioList({
  audios,
  selectedId,
  onSelect,
}: {
  audios: Audio[]
  selectedId?: string
  onSelect: (audio: Audio) => void
}) {
  if (audios.length === 0) return null
  return (
    <section aria-labelledby="audios-heading" className="flex flex-col gap-2">
      <h2 id="audios-heading" className="text-lg font-semibold">
        Audios
      </h2>
      <ul className="flex flex-col gap-2">
        {audios.map((audio) => {
          const selected = audio.id === selectedId
          return (
            <li key={audio.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(audio)}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-4 py-2 text-left font-medium transition-colors ${
                  selected
                    ? 'border-accent bg-accent text-on-accent'
                    : 'border-edge bg-surface text-ink hover:bg-muted'
                }`}
              >
                <span>{audio.name}</span>
                {selected && <span className="text-sm">&#10003; Selected</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
