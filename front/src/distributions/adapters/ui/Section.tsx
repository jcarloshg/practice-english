import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function Section({ title, icon: Icon, className, children }: { title: string; icon: LucideIcon; className: string; children: ReactNode }) {
  return (
    <Card className={`min-w-0 shadow-none ${className}`}>
      <CardHeader>
        <CardTitle>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Icon size={20} aria-hidden="true" className="shrink-0" />
            {title}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  )
}
