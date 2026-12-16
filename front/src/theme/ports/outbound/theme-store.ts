export interface ThemeStore {
  read(): string | undefined
  write(theme: string): void
}
