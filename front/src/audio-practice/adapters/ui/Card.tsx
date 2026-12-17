import type { ReactNode } from 'react'
import { Card as UiCard, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export { Skeleton } from '@/components/ui/skeleton'

/** A page section on the shadcn card: an optional titled header and the content, exposed as a named region. */
export function Card({
  id,
  title,
  emphasis = false,
  action,
  children,
}: {
  id?: string
  title?: string
  /** The focal card of a page: larger title. */
  emphasis?: boolean
  /** Optional control shown at the end of the title row. */
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <UiCard role="region" aria-labelledby={title ? `${id}-heading` : undefined} className="h-full">
      {title && (
        <CardHeader>
          <CardTitle id={`${id}-heading`} className={emphasis ? 'text-2xl' : undefined}>
            {title}
          </CardTitle>
          {action && <CardAction>{action}</CardAction>}
        </CardHeader>
      )}
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </UiCard>
  )
}
