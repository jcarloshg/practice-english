import { Check, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { SentenceStatus } from '../../domain/writing'
import { messages } from './messages'

/** The state of a sentence in words and an icon, never color alone (UX-013, DS-006). */
export function StatusBadge({ status }: { status: SentenceStatus }) {
  const passed = status === 'passed'
  return (
    <Badge variant={passed ? 'default' : 'secondary'}>
      {passed ? <Check aria-hidden="true" /> : <Clock aria-hidden="true" />}
      {passed ? messages.statusPassed : messages.statusPending}
    </Badge>
  )
}
