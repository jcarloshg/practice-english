import { Button } from '@/components/ui/button'
import { Link, type ErrorComponentProps } from '@tanstack/react-router'
import { Message } from '../audio-practice/adapters/ui/Message'
import { errorMessage } from '../query/error-message'

/** Route-level error boundary: a plain message, never the raw error (TS-033). */
export function RouteError({ error, reset }: ErrorComponentProps) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-[28px] leading-tight font-bold text-heading">Something went wrong</h1>
      <div className="flex flex-col items-start gap-4">
        <Message text={errorMessage(error)} />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={reset}>
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link to="/home">Back to Home</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
