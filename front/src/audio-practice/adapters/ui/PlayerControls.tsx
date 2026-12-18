import { Button } from '@/components/ui/button'
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import type { SessionState } from '../../domain/practice-session'

export function PlayerControls({
  state,
  disabled,
  onPlay,
  onPause,
  onPrevious,
  onNext,
}: {
  state: SessionState
  disabled: boolean
  onPlay: () => void
  onPause: () => void
  /** Omit a handler to disable its button (no audio before or after the current one). */
  onPrevious?: () => void
  onNext?: () => void
}) {
  const running = state === 'playing' || state === 'waiting'
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button type="button" size="icon" variant="outline" aria-label="Previous" title="Previous" className="size-11" onClick={onPrevious} disabled={!onPrevious}>
        <SkipBack size={20} aria-hidden="true" />
      </Button>
      <Button
        type="button"
        size="icon"
        aria-label={running ? 'Pause' : 'Play'}
        title={running ? 'Pause' : 'Play'}
        className="size-11"
        onClick={running ? onPause : onPlay}
        disabled={disabled}
      >
        {running ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
      </Button>
      <Button type="button" size="icon" variant="outline" aria-label="Next" title="Next" className="size-11" onClick={onNext} disabled={!onNext}>
        <SkipForward size={20} aria-hidden="true" />
      </Button>
    </div>
  )
}
