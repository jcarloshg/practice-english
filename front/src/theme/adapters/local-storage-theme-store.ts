import type { ThemeStore } from '../ports/outbound/theme-store'

export const THEME_STORAGE_KEY = 'practice-english:theme'

// Storage can be blocked (private mode, policies): the theme must still work for the visit.
export class LocalStorageThemeStore implements ThemeStore {
  read() {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) ?? undefined
    } catch {
      return undefined
    }
  }

  write(theme: string) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // ignored on purpose
    }
  }
}
