import { Bot, ChartColumn, GraduationCap, House, ListMusic, PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, Outlet, useRouterState, type LinkProps } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { GridOverlay } from './layout/GridOverlay'
import { skills } from './skills'
import { ThemeToggle } from './theme/adapters/ui/ThemeToggle'

type NavItem = { path: string; label: string; icon: LucideIcon; children?: NavItem[] }

const manageAudios: NavItem = { path: '/manage-audios', label: 'Manage audios', icon: ListMusic }
// Manage audios is a child of Listening.
const nav: NavItem[] = [
  { path: '/home', label: 'Home', icon: House },
  ...skills.map(({ path, label, icon, key }): NavItem => ({ path, label, icon, ...(key === 'listening' ? { children: [manageAudios] } : {}) })),
  { path: '/analysis', label: 'Analysis', icon: ChartColumn },
  { path: '/analysis-models', label: 'Analysis models', icon: Bot },
]

const base = 'flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm font-medium'

function NavLinkItem({ path, label, icon: Icon, children }: NavItem) {
  return (
    <li>
      <Link
        to={path as LinkProps['to']}
        activeProps={{ className: `${base} bg-sidebar-accent text-sidebar-accent-foreground` }}
        inactiveProps={{ className: `${base} text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground` }}
      >
        <Icon size={16} aria-hidden="true" className="shrink-0" />
        {label}
      </Link>
      {children && (
        <ul className="mt-1 ml-3.5 flex flex-col gap-1 border-l pl-2.5">
          {children.map((child) => (
            <NavLinkItem key={child.path} {...child} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function App() {
  const mainRef = useRef<HTMLElement>(null)
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const first = useRef(true)
  const [showGrid, setShowGrid] = useState(false)
  const [menuOpen, setMenuOpen] = useState(true)
  const hideRef = useRef<HTMLButtonElement>(null)
  const showRef = useRef<HTMLButtonElement>(null)
  // The pressed button disappears, so the focus moves to the one that undoes it.
  const toggleMenu = (open: boolean) => {
    flushSync(() => setMenuOpen(open))
    ;(open ? hideRef : showRef).current?.focus()
  }
  // After a navigation the focus moves to the content, so keyboard and screen-reader users start there.
  useEffect(() => {
    if (first.current) first.current = false
    else mainRef.current?.focus()
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground md:flex-row">
      <a
        href="#content"
        className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10"
      >
        Skip to content
      </a>
      <aside id="menu" hidden={!menuOpen} className="flex flex-col gap-4 border-b bg-sidebar p-4 text-sidebar-foreground md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:self-start md:overflow-y-auto md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-base font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <GraduationCap size={20} aria-hidden="true" />
            </span>
            Practice English
          </span>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button ref={hideRef} type="button" variant="ghost" size="icon" className="size-11" aria-label="Hide menu" aria-expanded="true" aria-controls="menu" onClick={() => toggleMenu(false)}>
              <PanelLeftClose aria-hidden="true" />
            </Button>
          </div>
        </div>
        <nav aria-label="Skills">
          <ul className="flex flex-wrap gap-1 md:flex-col">
            {nav.map((item, index) => (
              <Fragment key={item.path}>
                {/* Separators set Home and Analysis apart from the skills. */}
                {(index === 1 || item.path === '/analysis') && (
                  <li aria-hidden="true" className="h-6 w-px self-center bg-border md:my-2 md:h-px md:w-full" />
                )}
                <NavLinkItem {...item} />
              </Fragment>
            ))}
          </ul>
        </nav>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 border-t px-2 pt-2 text-sm font-medium">
          Grid columns
          <Switch checked={showGrid} onCheckedChange={setShowGrid} />
        </label>
      </aside>
      <main ref={mainRef} id="content" tabIndex={-1} className="relative min-w-0 flex-1 p-4 outline-none md:p-8">
        {!menuOpen && (
          <Button ref={showRef} type="button" variant="outline" size="icon" className="mb-4 size-11" aria-label="Show menu" aria-expanded="false" aria-controls="menu" onClick={() => toggleMenu(true)}>
            <PanelLeftOpen aria-hidden="true" />
          </Button>
        )}
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
        {showGrid && <GridOverlay />}
      </main>
    </div>
  )
}
