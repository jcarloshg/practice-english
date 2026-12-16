import type { Theme } from '../domain/theme'
import type { SystemThemePreference } from '../ports/outbound/system-theme-preference'
import type { ThemeApplier } from '../ports/outbound/theme-applier'
import type { ThemeStore } from '../ports/outbound/theme-store'

export class FakeThemeStore implements ThemeStore {
  value: string | undefined
  private readonly keepsWrites: boolean
  constructor(value?: string, keepsWrites = true) {
    this.value = value
    this.keepsWrites = keepsWrites
  }
  read() {
    return this.value
  }
  write(theme: string) {
    if (this.keepsWrites) this.value = theme
  }
}

export class FakeSystemPreference implements SystemThemePreference {
  private readonly dark: boolean
  constructor(dark = false) {
    this.dark = dark
  }
  prefersDark() {
    return this.dark
  }
}

export class FakeApplier implements ThemeApplier {
  applied: Theme[] = []
  apply(theme: Theme) {
    this.applied.push(theme)
  }
}
