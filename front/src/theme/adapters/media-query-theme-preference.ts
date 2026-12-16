import type { SystemThemePreference } from '../ports/outbound/system-theme-preference'

export class MediaQueryThemePreference implements SystemThemePreference {
  prefersDark() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches
  }
}
