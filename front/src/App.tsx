import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ListeningPage } from './audio-practice/adapters/ui/ListeningPage'
import type { AudioPracticeUseCases } from './audio-practice/ports/inbound/use-cases'
import { HomePage } from './home/adapters/ui/HomePage'
import type { HomeUseCases } from './home/ports/inbound/use-cases'
import { ThemeToggle } from './theme/adapters/ui/ThemeToggle'

const skills = [
  { path: '/home', label: 'Home' },
  { path: '/listening', label: 'Listening' },
  { path: '/talk', label: 'Talk' },
  { path: '/write', label: 'Write' },
  { path: '/read', label: 'Read' },
]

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

export default function App({ audioPractice, home }: { audioPractice: AudioPracticeUseCases; home: HomeUseCases }) {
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
                      isActive ? 'bg-tint-primary font-semibold text-primary-text' : 'text-text hover:bg-bg active:bg-tint-info'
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
      <main id="content" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none md:p-8">
        <div className="mx-auto max-w-5xl">
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage useCases={home} />} />
            <Route path="/listening" element={<ListeningPage useCases={audioPractice} />} />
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
