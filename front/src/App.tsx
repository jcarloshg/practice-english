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
  return <h1 className="text-[28px] font-bold text-heading">{title}</h1>
}

export default function App({ audioPractice }: { audioPractice: AudioPracticeUseCases }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text md:flex-row">
      <aside className="flex flex-col gap-6 border-b border-border bg-surface p-4 md:w-60 md:shrink-0 md:border-r md:border-b-0 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold text-primary-text">Practice English</span>
          <ThemeToggle />
        </div>
        <nav aria-label="Skills">
          <ul className="flex flex-wrap gap-2 md:flex-col">
            {skills.map(({ path, label }) => (
              <li key={path}>
                <NavLink
                  to={path}
                  className={({ isActive }) =>
                    `inline-flex min-h-11 w-full items-center rounded-xl px-4 font-medium ${
                      isActive ? 'bg-tint-primary font-semibold text-primary-text' : 'text-text hover:bg-bg'
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-3xl">
          <Routes>
            <Route path="/" element={<Navigate to="/listening" replace />} />
            <Route path="/listening" element={<ListeningPage useCases={audioPractice} />} />
            {skills
              .filter(({ path }) => path !== '/listening')
              .map(({ path, label }) => (
                <Route key={path} path={path} element={<SkillPage title={label} />} />
              ))}
          </Routes>
        </div>
      </main>
    </div>
  )
}
