import { Moon, Sun } from 'lucide-react'
import { useTheme } from './theme-context'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={dark}
      onClick={toggle}
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-text hover:bg-bg"
    >
      {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  )
}
