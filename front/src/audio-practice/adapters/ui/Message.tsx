import { CircleAlert, Info } from 'lucide-react'
import { Alert } from '@/components/ui/alert'

/** An error or info message: icon and text carry the meaning (UX-013); errors are announced as alerts, info as status. */
export function Message({ text, tone = 'error' }: { text: string; tone?: 'error' | 'info' }) {
  const error = tone === 'error'
  return (
    <Alert variant={error ? 'destructive' : 'default'} role={error ? 'alert' : 'status'}>
      {error ? <CircleAlert aria-hidden="true" /> : <Info aria-hidden="true" />}
      <span>{text}</span>
    </Alert>
  )
}
