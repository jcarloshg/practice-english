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
      <Button type="button" onClick={onPlay} disabled={disabled || running}>
        <Play size={16} aria-hidden="true" />
        Play
      </Button>
      <Button type="button" variant="outline" onClick={onPause} disabled={!running} className="bg-card">
        <Pause size={16} aria-hidden="true" />
        Pause
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        Status: <span className="font-semibold text-foreground">{labels[state] ?? state}</span>
      </p>
    </div>
  )
}
