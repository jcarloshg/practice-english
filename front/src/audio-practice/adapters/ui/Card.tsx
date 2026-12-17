import type { ReactNode } from 'react'

/** Bordered surface with an optional section title. No shadow: elevation is only for floating things. */
export function Card({
  id,
  title,
  children,
}: {
  id?: string
  title?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={title ? `${id}-heading` : undefined} className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
      {title && (
        <h2 id={`${id}-heading`} className="text-xl leading-snug font-bold text-heading">
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}

/** Pulsing placeholder that keeps the final layout while data loads. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-border ${className}`} />
}
