import { Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { messages } from './messages'

/** Same structure as the loaded conversation, so nothing jumps when the data arrives (CP-066). */
export function WriteSkeleton() {
  return (
    <div role="status" aria-label={messages.loading} className="flex flex-col gap-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24" />
      <Skeleton className="h-28" />
    </div>
  )
}
