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
      <h2 id="audios-heading" className="text-xl font-bold text-heading">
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
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2 text-left font-medium ${
                  selected
                    ? 'border-primary bg-tint-primary text-primary-text'
                    : 'border-border bg-surface text-text hover:bg-bg'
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
