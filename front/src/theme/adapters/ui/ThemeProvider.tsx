import { useState, type ReactNode } from 'react'
import type { Theme } from '../../domain/theme'
import type { ThemeUseCases } from '../../ports/inbound/use-cases'
import { ThemeContext } from './theme-context'

export function ThemeProvider({ useCases, children }: { useCases: ThemeUseCases; children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => useCases.loadTheme.execute())
  const toggle = () => setTheme((current) => useCases.toggleTheme.execute(current))
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>
}
