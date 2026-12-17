import type { ReactNode } from 'react'

/** Bordered surface with an optional section title. No shadow: elevation is only for floating things. */
export function Card({
  id,
  title,
  emphasis = false,
  action,
  children,
}: {
  id?: string
  title?: string
  /** The focal card of a page: larger title and padding. */
  emphasis?: boolean
  /** Optional control shown at the end of the title row. */
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-labelledby={title ? `${id}-heading` : undefined} className={`flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface ${emphasis ? 'p-8' : 'p-6'}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id={`${id}-heading`} className={`${emphasis ? 'text-2xl' : 'text-xl'} leading-snug font-bold text-heading`}>
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/** Pulsing placeholder that keeps the final layout while data loads. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-border ${className}`} />
}
