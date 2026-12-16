import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ListeningPage } from './audio-practice/adapters/ui/ListeningPage'
import type { AudioPracticeUseCases } from './audio-practice/ports/inbound/use-cases'
import { ThemeToggle } from './theme/adapters/ui/ThemeToggle'

const skills = [
  { path: '/listening', label: 'Listening' },
  { path: '/talk', label: 'Talk' },
  { path: '/write', label: 'Write' },
  { path: '/read', label: 'Read' },
]

function SkillPage({ title }: { title: string }) {
  return <h1 className="text-3xl font-bold text-ink">{title}</h1>
}

export default function App({ audioPractice }: { audioPractice: AudioPracticeUseCases }) {
  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="border-b border-edge bg-surface">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 p-4">
          <span className="text-lg font-bold">Practice English</span>
          <ThemeToggle />
          <nav aria-label="Skills" className="w-full sm:order-none sm:w-auto sm:flex-1 sm:px-6">
            <ul className="flex flex-wrap gap-2">
              {skills.map(({ path, label }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    className={({ isActive }) =>
                      `inline-flex min-h-11 items-center rounded-lg px-4 font-medium ${
                        isActive ? 'bg-accent text-on-accent' : 'text-ink-muted hover:bg-muted'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl p-4 sm:p-6">
        <Routes>
          <Route path="/" element={<Navigate to="/listening" replace />} />
          <Route path="/listening" element={<ListeningPage useCases={audioPractice} />} />
          {skills
            .filter(({ path }) => path !== '/listening')
            .map(({ path, label }) => (
              <Route key={path} path={path} element={<SkillPage title={label} />} />
            ))}
        </Routes>
      </main>
    </div>
  )
}
