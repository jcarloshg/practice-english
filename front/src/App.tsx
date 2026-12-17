import { GraduationCap, House, ListMusic, type LucideIcon } from 'lucide-react'
import { Fragment, useEffect, useRef } from 'react'
import { Link, Outlet, useRouterState, type LinkProps } from '@tanstack/react-router'
import { skills } from './skills'
import { ThemeToggle } from './theme/adapters/ui/ThemeToggle'

type NavItem = { path: string; label: string; icon: LucideIcon; children?: NavItem[] }

const manageAudios: NavItem = { path: '/manage-audios', label: 'Manage audios', icon: ListMusic }
// Manage audios is a child of Listening.
const nav: NavItem[] = [
  { path: '/home', label: 'Home', icon: House },
  ...skills.map(({ path, label, icon, key }): NavItem => ({ path, label, icon, ...(key === 'listening' ? { children: [manageAudios] } : {}) })),
]

const base = 'inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-4 font-medium'

function NavLinkItem({ path, label, icon: Icon, children }: NavItem) {
  return (
    <li>
      <Link
        to={path as LinkProps['to']}
        activeProps={{ className: `${base} bg-tint-primary font-semibold text-primary-text` }}
        inactiveProps={{ className: `${base} text-text hover:bg-bg active:bg-tint-info` }}
      >
        <Icon size={20} aria-hidden="true" className="shrink-0" />
        {label}
      </Link>
      {children && (
        <ul className="mt-2 flex flex-col gap-2 pl-6">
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
  // After a navigation the focus moves to the content, so keyboard and screen-reader users start there.
  useEffect(() => {
    if (first.current) first.current = false
    else mainRef.current?.focus()
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text md:flex-row">
      <a
        href="#content"
        className="sr-only rounded-xl bg-primary px-6 py-3 font-semibold text-onprimary focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10"
      >
        Skip to content
      </a>
      <aside className="flex flex-col gap-6 border-b border-border bg-surface p-4 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:self-start md:overflow-y-auto md:border-r md:border-b-0 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-lg font-bold text-heading">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-onprimary">
              <GraduationCap size={20} aria-hidden="true" />
            </span>
            Practice English
          </span>
          <ThemeToggle />
        </div>
        <nav aria-label="Skills">
          <ul className="flex flex-wrap gap-2 md:flex-col">
            {nav.map((item, index) => (
              <Fragment key={item.path}>
                {index === 1 && (
                  <li aria-hidden="true" className="h-11 w-px self-center bg-border md:my-2 md:h-px md:w-full" />
                )}
                <NavLinkItem {...item} />
              </Fragment>
            ))}
          </ul>
        </nav>
      </aside>
      <main ref={mainRef} id="content" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none md:p-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
