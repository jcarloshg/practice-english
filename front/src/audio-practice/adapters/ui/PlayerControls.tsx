import type { SessionState } from '../../domain/practice-session'

export function PlayerControls({
  state,
  disabled,
  onPlay,
  onPause,
}: {
  state: SessionState
  disabled: boolean
  onPlay: () => void
  onPause: () => void
}) {
  const running = state === 'playing' || state === 'waiting'
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onPlay}
        disabled={disabled || running}
        className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:opacity-40"
      >
        Play
      </button>
      <button
        type="button"
        onClick={onPause}
        disabled={!running}
        className="rounded-lg bg-slate-700 px-4 py-2 font-medium text-white disabled:opacity-40"
      >
        Pause
      </button>
      <span className="text-sm text-slate-500">{state}</span>
    </div>
  )
}
