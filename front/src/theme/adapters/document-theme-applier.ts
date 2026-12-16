import type { Theme } from '../domain/theme'
import type { ThemeApplier } from '../ports/outbound/theme-applier'

export class DocumentThemeApplier implements ThemeApplier {
  apply(theme: Theme) {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }
}
