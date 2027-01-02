import { Pause, Play, SkipBack, SkipForward, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface RunBarProps {
  /** The id of the form that Run submits, so Enter in its fields runs too. */
  form: string
  running: boolean
  canRun: boolean
  canPrev: boolean
  canNext: boolean
  onPause: () => void
  onPrev: () => void
  onNext: () => void
  onRunInstantly: () => void
  className: string
}

/**
 * Run, Prev, Next and Run instantly, stuck to the bottom of the screen.
 * Place it as the last child of the page content: it stays in view while that content scrolls.
 */
export function RunBar({ form, running, canRun, canPrev, canNext, onPause, onPrev, onNext, onRunInstantly, className }: RunBarProps) {
  return (
    <div role="group" aria-label="Run controls" data-run-bar className={`sticky bottom-0 z-20 flex flex-wrap items-center justify-center gap-2 rounded-xl border bg-card p-4 ${className}`}>
      {/* Separate keys, so a click on Pause can never turn into a submit. */}
      {running ? (
        <Button key="pause" type="button" className="h-11 min-w-24" onClick={onPause}>
          <Pause aria-hidden="true" />
          Pause
        </Button>
      ) : (
        <Button key="run" type="submit" form={form} className="h-11 min-w-24" disabled={!canRun}>
          <Play aria-hidden="true" />
          Run
        </Button>
      )}
      <Button type="button" variant="outline" className="h-11" disabled={running || !canPrev} onClick={onPrev}>
        <SkipBack aria-hidden="true" />
        Prev
      </Button>
      <Button type="button" variant="outline" className="h-11" disabled={running || !canNext} onClick={onNext}>
        <SkipForward aria-hidden="true" />
        Next
      </Button>
      <Button type="button" variant="outline" className="h-11" disabled={running || !canRun} onClick={onRunInstantly}>
        <Zap aria-hidden="true" />
        Run instantly
      </Button>
    </div>
  )
}
