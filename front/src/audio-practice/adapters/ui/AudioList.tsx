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
  return (
    <ul className="flex flex-col gap-2">
      {audios.map((audio) => (
        <li key={audio.id}>
          <button
            type="button"
            aria-pressed={audio.id === selectedId}
            onClick={() => onSelect(audio)}
            className={`w-full rounded-lg px-4 py-2 text-left font-medium ${
              audio.id === selectedId ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {audio.name}
          </button>
        </li>
      ))}
    </ul>
  )
}
