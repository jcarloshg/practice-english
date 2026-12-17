import { Check, Clock } from 'lucide-react'
import type { SentenceStatus } from '../../domain/writing'
import { messages } from './messages'

/** The state of a sentence in words and an icon, never color alone (UX-013, DS-006). */
export function StatusBadge({ status }: { status: SentenceStatus }) {
  const passed = status === 'passed'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${
        passed ? 'bg-success-bg text-success-text' : 'bg-tint-warn text-warn-text'
      }`}
    >
      {passed ? <Check size={16} aria-hidden="true" /> : <Clock size={16} aria-hidden="true" />}
      {passed ? messages.statusPassed : messages.statusPending}
    </span>
  )
}
