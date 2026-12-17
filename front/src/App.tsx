import { GraduationCap, House, ListMusic, type LucideIcon } from 'lucide-react'
import { Fragment } from 'react'
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ListeningPage } from './audio-practice/adapters/ui/ListeningPage'
import type { AudioPracticeUseCases } from './audio-practice/ports/inbound/use-cases'
import { ManageAudiosPage } from './audio-management/adapters/ui/ManageAudiosPage'
import type { AudioManagementUseCases } from './audio-management/ports/inbound/use-cases'
import { HomePage } from './home/adapters/ui/HomePage'
import type { HomeUseCases } from './home/ports/inbound/use-cases'
import { skills } from './skills'
import { ThemeToggle } from './theme/adapters/ui/ThemeToggle'

type NavItem = { path: string; label: string; icon: LucideIcon; children?: NavItem[] }

const manageAudios: NavItem = { path: '/manage-audios', label: 'Manage audios', icon: ListMusic }
// Manage audios is a child of Listening.
const nav: NavItem[] = [
  { path: '/home', label: 'Home', icon: House },
  ...skills.map((skill): NavItem => (skill.key === 'listening' ? { ...skill, children: [manageAudios] } : skill)),
]

function NavLinkItem({ path, label, icon: Icon, children }: NavItem) {
  return (
    <li>
      <NavLink
        to={path}
        className={({ isActive }) =>
          `inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-4 font-medium ${
            isActive ? 'bg-tint-primary font-semibold text-primary-text' : 'text-text hover:bg-bg active:bg-tint-info'
          }`
        }
      >
        <Icon size={20} aria-hidden="true" className="shrink-0" />
        {label}
      </NavLink>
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

function SkillPage({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-[28px] leading-tight font-bold text-heading">{title}</h1>
      <div className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-xl leading-snug font-bold text-heading">{title} practice is not available yet</h2>
        <p className="mt-2 max-w-2xl text-text">
          This skill is coming soon. Open Listening to practice with your audios now.
        </p>
        <Link
          to="/listening"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-border px-6 font-semibold text-text hover:bg-bg active:bg-tint-info"
        >
          Go to Listening
        </Link>
      </div>
    </section>
  )
}

export default function App({
  audioPractice,
  home,
  audioManagement,
}: {
  audioPractice: AudioPracticeUseCases
  home: HomeUseCases
  audioManagement: AudioManagementUseCases
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text md:flex-row">
      <a
        href="#content"
        className="sr-only rounded-xl bg-primary px-6 py-3 font-semibold text-onprimary focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10"
      >
        Skip to content
      </a>
      <aside className="flex flex-col gap-6 border-b border-border bg-surface p-4 md:w-60 md:shrink-0 md:border-r md:border-b-0 md:p-6">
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
                  <li role="separator" aria-orientation="horizontal" className="h-11 w-px self-center bg-border md:my-2 md:h-px md:w-full" />
                )}
                <NavLinkItem {...item} />
              </Fragment>
            ))}
          </ul>
        </nav>
      </aside>
      <main id="content" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none md:p-8">
        <div className="mx-auto max-w-5xl">
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/talk" element={<Navigate to="/speak" replace />} />
            <Route path="/home" element={<HomePage useCases={home} />} />
            <Route path="/listening" element={<ListeningPage useCases={audioPractice} />} />
            <Route path="/manage-audios" element={<ManageAudiosPage useCases={audioManagement} />} />
            {skills
              .filter(({ path }) => !['/home', '/listening'].includes(path))
              .map(({ path, label }) => (
                <Route key={path} path={path} element={<SkillPage title={label} />} />
              ))}
          </Routes>
        </div>
      </main>
    </div>
  )
}
