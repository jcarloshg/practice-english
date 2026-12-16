export type Theme = 'light' | 'dark'

export function toggleTheme(theme: Theme): Theme {
  return theme === 'light' ? 'dark' : 'light'
}

export function parseTheme(value: unknown): Theme | undefined {
  return value === 'light' || value === 'dark' ? value : undefined
}
