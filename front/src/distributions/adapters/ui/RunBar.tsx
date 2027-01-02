import { Pause, Play, SkipBack, SkipForward, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { useSteps } from './useSteps'

type Steps = Omit<ReturnType<typeof useSteps>, 'history'>

/**
 * Run, Prev, Next and Run instantly, stuck to the bottom of the screen.
 * Place it as the last child of the page content: it stays in view while that content scrolls.
 * `form` is the id of the form that Run submits, so Enter in its fields runs too.
 */
export function RunBar({ form, steps, empty, canStep, canRun, count, className }: { form: string; steps: Steps; empty: boolean; canStep: boolean; canRun: boolean; count: number; className: string }) {
  return (
    <div role="group" aria-label="Run controls" data-run-bar className={`sticky bottom-0 z-20 flex flex-wrap items-center justify-center gap-2 rounded-xl border bg-card p-4 ${className}`}>
      {/* Separate keys, so a click on Pause can never turn into a submit. */}
      {steps.running ? (
        <Button key="pause" type="button" className="h-11 min-w-24" onClick={steps.pause}>
          <Pause aria-hidden="true" />
          Pause
        </Button>
      ) : (
        <Button key="run" type="submit" form={form} className="h-11 min-w-24" disabled={!canRun}>
          <Play aria-hidden="true" />
          Run
        </Button>
      )}
      <Button type="button" variant="outline" className="h-11" disabled={steps.running || empty} onClick={steps.prev}>
        <SkipBack aria-hidden="true" />
        Prev
      </Button>
      <Button type="button" variant="outline" className="h-11" disabled={steps.running || !canStep} onClick={steps.next}>
        <SkipForward aria-hidden="true" />
        Next
      </Button>
      <Button type="button" variant="outline" className="h-11" disabled={steps.running || !canRun} onClick={() => steps.runInstantly(count)}>
        <Zap aria-hidden="true" />
        Run instantly
      </Button>
    </div>
  )
}
