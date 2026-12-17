import type { ReactNode } from 'react'
import { Card as UiCard, CardAction, CardHeader, CardTitle } from '@/components/ui/card'

export { Skeleton } from '@/components/ui/skeleton'

/** A page section on the shadcn card: bordered surface, optional titled header, no shadow. */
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
    <UiCard asChild className={`h-full ${emphasis ? 'p-8' : ''}`}>
      <section aria-labelledby={title ? `${id}-heading` : undefined}>
        {title && (
          <CardHeader>
            <CardTitle id={`${id}-heading`} className={emphasis ? 'text-2xl' : undefined}>
              {title}
            </CardTitle>
            {action && <CardAction>{action}</CardAction>}
          </CardHeader>
        )}
        {children}
      </section>
    </UiCard>
  )
}
