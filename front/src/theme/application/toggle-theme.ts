import { toggleTheme, type Theme } from '../domain/theme'
import type { ThemeApplier } from '../ports/outbound/theme-applier'
import type { ThemeStore } from '../ports/outbound/theme-store'

export class ToggleTheme {
  private readonly store: ThemeStore
  private readonly applier: ThemeApplier

  constructor(store: ThemeStore, applier: ThemeApplier) {
    this.store = store
    this.applier = applier
  }

  execute(current: Theme): Theme {
    const next = toggleTheme(current)
    this.applier.apply(next)
    this.store.write(next)
    return next
  }
}
