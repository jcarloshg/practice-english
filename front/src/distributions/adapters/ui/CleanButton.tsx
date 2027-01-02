import { Trash2 } from 'lucide-react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import type { useSteps } from './useSteps'

type Steps = Omit<ReturnType<typeof useSteps>, 'history'>

/** Clearing cannot be undone, so it sits apart from the run buttons and asks first. */
export function CleanButton({ steps, empty, noun }: { steps: Steps; empty: boolean; noun: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" className="h-11 self-start" disabled={empty && !steps.hasUndone}>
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
  )
}
