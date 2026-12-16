import { parseTheme, type Theme } from '../domain/theme'
import type { SystemThemePreference } from '../ports/outbound/system-theme-preference'
import type { ThemeApplier } from '../ports/outbound/theme-applier'
import type { ThemeStore } from '../ports/outbound/theme-store'

export class LoadTheme {
  private readonly store: ThemeStore
  private readonly system: SystemThemePreference
  private readonly applier: ThemeApplier

  constructor(store: ThemeStore, system: SystemThemePreference, applier: ThemeApplier) {
    this.store = store
    this.system = system
    this.applier = applier
  }

  execute(): Theme {
    const theme = parseTheme(this.store.read()) ?? (this.system.prefersDark() ? 'dark' : 'light')
    this.applier.apply(theme)
    return theme
  }
}
