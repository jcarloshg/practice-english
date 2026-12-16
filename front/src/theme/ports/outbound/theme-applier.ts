import type { Theme } from '../../domain/theme'

export interface ThemeApplier {
  apply(theme: Theme): void
}
