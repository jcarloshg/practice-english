import { Moon, Sun } from 'lucide-react'
import { Toggle } from '@/components/ui/toggle'
import { useTheme } from './theme-context'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <Toggle variant="outline" aria-label="Dark theme" pressed={dark} onPressedChange={toggle} className="size-11 p-0">
      {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </Toggle>
  )
}
