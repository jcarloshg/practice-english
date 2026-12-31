import { createElement, type ReactNode } from 'react'
import { navIcon } from './navigation'

/** The h1 of a page, with the icon of its menu item. `path` is that item's path. */
export function PageTitle({ path, children }: { path: string; children: ReactNode }) {
  const icon = navIcon(path)
  return (
    <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
      {icon && createElement(icon, { size: 24, 'aria-hidden': true, className: 'shrink-0' })}
      {children}
    </h1>
  )
}
