import { Pause, Play, SkipBack, SkipForward, Trash2, Zap } from 'lucide-react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import type { useSteps } from './useSteps'

type Steps = Omit<ReturnType<typeof useSteps>, 'history'>

/** Run (a submit button, so Enter runs too), Prev, Next, Run instantly and Clean. */
export function RunControls({ steps, empty, canStep, canRun, count, noun }: { steps: Steps; empty: boolean; canStep: boolean; canRun: boolean; count: number; noun: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Separate keys, so a click on Pause can never turn into a submit. */}
      {steps.running ? (
        <Button key="pause" type="button" className="h-11 min-w-24" onClick={steps.pause}>
          <Pause aria-hidden="true" />
          Pause
        </Button>
      ) : (
        <Button key="run" type="submit" className="h-11 min-w-24" disabled={!canRun}>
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
      <Button
        type="button"
        variant="outline"
        className="h-11"
        disabled={steps.running || !canRun}
        onClick={() => steps.runInstantly(count)}
      >
        <Zap aria-hidden="true" />
        Run instantly
      </Button>
      {/* Clearing cannot be undone, so it sits apart and asks first. */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button type="button" variant="ghost" className="ml-auto h-11" disabled={empty && !steps.hasUndone}>
            <Trash2 aria-hidden="true" />
            Clean
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all {noun}?</AlertDialogTitle>
            <AlertDialogDescription>This removes all {noun} and their results. It cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
            <AlertDialogAction className="h-11" onClick={steps.clear}>
              Clear {noun}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
