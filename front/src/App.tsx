import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ListeningPage } from './audio-practice/adapters/ui/ListeningPage'
import { createAudioPractice } from './audio-practice/composition'

const skills = [
  { path: '/listening', label: 'Listening' },
  { path: '/talk', label: 'Talk' },
  { path: '/write', label: 'Write' },
  { path: '/read', label: 'Read' },
]

const audioPractice = createAudioPractice()

function SkillPage({ title }: { title: string }) {
  return <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white shadow">
        <ul className="mx-auto flex max-w-3xl gap-2 p-4">
          {skills.map(({ path, label }) => (
            <li key={path}>
              <NavLink
                to={path}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-2 font-medium ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mx-auto max-w-3xl p-6">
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
