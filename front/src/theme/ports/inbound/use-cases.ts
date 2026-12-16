import type { Theme } from '../../domain/theme'

export interface ThemeUseCases {
  loadTheme: { execute(): Theme }
  toggleTheme: { execute(current: Theme): Theme }
}
