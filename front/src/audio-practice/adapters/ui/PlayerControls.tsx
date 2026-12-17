import { Pause, Play } from 'lucide-react'
import type { SessionState } from '../../domain/practice-session'

const labels: Record<SessionState, string> = {
  idle: 'Idle',
  playing: 'Playing',
  waiting: 'Waiting',
  paused: 'Paused',
}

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
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onPlay}
        disabled={disabled || running}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-onprimary hover:opacity-90 active:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Play size={16} aria-hidden="true" />
        Play
      </button>
      <button
        type="button"
        onClick={onPause}
        disabled={!running}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-6 font-semibold text-text hover:bg-bg active:bg-tint-info disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Pause size={16} aria-hidden="true" />
        Pause
      </button>
      <p role="status" className="text-sm text-muted">
        Status: <span className="font-semibold text-text">{labels[state] ?? state}</span>
      </p>
    </div>
  )
}
