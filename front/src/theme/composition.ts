import { DocumentThemeApplier } from './adapters/document-theme-applier'
import { LocalStorageThemeStore } from './adapters/local-storage-theme-store'
import { MediaQueryThemePreference } from './adapters/media-query-theme-preference'
import { LoadTheme } from './application/load-theme'
import { ToggleTheme } from './application/toggle-theme'
import type { ThemeUseCases } from './ports/inbound/use-cases'

// The only place where theme adapters are wired into use cases.
export function createTheme(): ThemeUseCases {
  const store = new LocalStorageThemeStore()
  const applier = new DocumentThemeApplier()
  return {
    loadTheme: new LoadTheme(store, new MediaQueryThemePreference(), applier),
    toggleTheme: new ToggleTheme(store, applier),
  }
}
