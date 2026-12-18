import { Button } from '@/components/ui/button'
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
      <Button type="button" onClick={running ? onPause : onPlay} disabled={disabled}>
        {running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {running ? 'Pause' : 'Play'}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        Status: <span className="font-semibold text-foreground">{labels[state] ?? state}</span>
      </p>
    </div>
  )
}
