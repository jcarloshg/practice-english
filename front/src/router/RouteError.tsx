import { Link, type ErrorComponentProps } from '@tanstack/react-router'
import { Message } from '../audio-practice/adapters/ui/Message'
import { errorMessage } from '../query/error-message'

const secondary = 'inline-flex min-h-11 items-center rounded-xl border border-border px-6 font-semibold text-text hover:bg-bg active:bg-tint-info'

/** Route-level error boundary: a plain message, never the raw error (TS-033). */
export function RouteError({ error, reset }: ErrorComponentProps) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-[28px] leading-tight font-bold text-heading">Something went wrong</h1>
      <div className="flex flex-col items-start gap-4">
        <Message text={errorMessage(error)} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={reset} className={secondary}>
            Try again
          </button>
          <Link to="/home" className={secondary}>
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  )
}
