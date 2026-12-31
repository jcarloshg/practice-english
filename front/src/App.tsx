import { Bot, ChartColumn, ChartColumnBig, ChartSpline, GraduationCap, House, ListMusic, PanelLeftClose, PanelLeftOpen, Shapes, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useRouterState, type LinkProps } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { distributions } from './distributions/adapters/ui/catalog'
import { GridOverlay } from './layout/GridOverlay'
import { skills } from './skills'
import { ThemeToggle } from './theme/adapters/ui/ThemeToggle'

type NavItem = { path: string; label: string; icon: LucideIcon; children?: NavItem[]; exact?: boolean }

const manageAudios: NavItem = { path: '/manage-audios', label: 'Manage audios', icon: ListMusic }
// Each distribution is a child of Distributions, which is current only on its own page.
const distributionsNav: NavItem = {
  path: '/distributions',
  label: 'Distributions',
  icon: ChartSpline,
  exact: true,
  children: distributions.map(({ path, name }) => ({ path, label: name.replace(' distribution', ''), icon: ChartColumnBig })),
}
// Manage audios is a child of Listening. A section without a title (Home) has no heading.
const sections: { title?: string; items: NavItem[] }[] = [
  { items: [{ path: '/home', label: 'Home', icon: House }] },
  {
    title: 'English',
    items: [
      ...skills.map(({ path, label, icon, key }): NavItem => ({ path, label, icon, ...(key === 'listening' ? { children: [manageAudios] } : {}) })),
      { path: '/analysis', label: 'Analysis', icon: ChartColumn },
    ],
  },
  { title: 'AI', items: [{ path: '/analysis-models', label: 'Analysis models', icon: Bot }] },
  { title: 'Probability & Statistics', items: [distributionsNav, { path: '/combinations', label: 'Combinations', icon: Shapes }] },
]

const base = 'flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm font-medium'

function NavLinkItem({ path, label, icon: Icon, children, exact = false, collapsed }: NavItem & { collapsed: boolean }) {
  const item = collapsed ? `${base} justify-center` : base
  return (
    <li>
      <Link
        title={collapsed ? label : undefined}
        to={path as LinkProps['to']}
        activeOptions={{ exact }}
        activeProps={{ className: `${item} bg-sidebar-accent text-sidebar-accent-foreground` }}
        inactiveProps={{ className: `${item} text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground` }}
      >
        <Icon size={16} aria-hidden="true" className="shrink-0" />
        <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
      </Link>
      {children && (
        <ul className={collapsed ? 'mt-1 flex flex-col gap-1' : 'mt-1 ml-3.5 flex flex-col gap-1 border-l pl-2.5'}>
          {children.map((child) => (
            <NavLinkItem key={child.path} {...child} collapsed={collapsed} />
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
  const [collapsed, setCollapsed] = useState(false)
  // The simulation pages use the whole width; the other pages keep a centered column.
  const width = pathname.startsWith('/distributions/') || pathname === '/combinations' ? 'w-full' : 'mx-auto max-w-5xl'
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
      <aside id="menu" className={`flex flex-col gap-4 border-b bg-sidebar p-4 text-sidebar-foreground md:sticky md:top-0 md:h-screen md:shrink-0 md:self-start md:overflow-y-auto md:border-r md:border-b-0 ${collapsed ? 'md:w-16 md:px-2' : 'md:w-60'}`}>
        <span className={`flex items-center gap-2 text-base font-semibold ${collapsed ? 'justify-center' : ''}`}>
          <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <GraduationCap size={20} aria-hidden="true" />
          </span>
          <span className={collapsed ? 'sr-only' : undefined}>Practice English</span>
        </span>
        <nav aria-label="Skills">
          <ul className="flex flex-col gap-4">
            {sections.map(({ title, items }) => {
              const headingId = title && `nav-${items[0].path.slice(1)}`
              return (
                <li key={items[0].path} className={title && collapsed ? 'border-t pt-4' : undefined}>
                  {title && (
                    <h2 id={headingId} className={collapsed ? 'sr-only' : 'mb-1 px-2 text-xs font-semibold text-muted-foreground'}>
                      {title}
                    </h2>
                  )}
                  <ul aria-labelledby={headingId} className="flex flex-wrap gap-1 md:flex-col">
                    {items.map((item) => (
                      <NavLinkItem key={item.path} {...item} collapsed={collapsed} />
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        </nav>
        {/* Display controls, pinned to the bottom of the menu. */}
        <div className="mt-auto flex flex-col gap-2 border-t pt-2">
          <label title={collapsed ? 'Grid columns' : undefined} className={`flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium ${collapsed ? 'justify-center' : 'justify-between px-2'}`}>
            <span className={collapsed ? 'sr-only' : undefined}>Grid columns</span>
            <Switch checked={showGrid} onCheckedChange={setShowGrid} />
          </label>
          <div className={`flex items-center gap-2 ${collapsed ? 'flex-col' : 'justify-between px-2'}`}>
            <ThemeToggle />
            <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={collapsed ? 'Expand menu' : 'Collapse menu'} title={collapsed ? 'Expand menu' : 'Collapse menu'} aria-expanded={!collapsed} aria-controls="menu" onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </aside>
      <main ref={mainRef} id="content" tabIndex={-1} className="relative min-w-0 flex-1 p-4 outline-none md:p-8">
        <div className={width}>
          <Outlet />
        </div>
        {showGrid && <GridOverlay width={width} />}
      </main>
    </div>
  )
}
