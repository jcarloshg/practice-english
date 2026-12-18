import type { SessionState } from '../../domain/practice-session'

const labels: Record<SessionState, string> = {
  idle: 'Idle',
  playing: 'Playing',
  waiting: 'Waiting',
  paused: 'Paused',
}

/** The state of the practice session as text, announced politely. */
export function PlayerStatus({ state }: { state: SessionState }) {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      Status: <span className="font-semibold text-foreground">{labels[state] ?? state}</span>
    </p>
  )
}
