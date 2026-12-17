import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const css = readFileSync(new URL('../../index.css', import.meta.url), 'utf8')
const theme = css.slice(css.indexOf('@theme inline'))

test('every Learnly variable is still defined for light and dark', () => {
  // Arrange
  const names = ['bg', 'surface', 'border', 'text', 'muted', 'heading', 'primary', 'onprimary', 'accent', 'tint-info', 'error', 'success']
  // Act / Assert
  for (const name of names) expect(css, name).toMatch(new RegExp(`--${name}:`))
  expect(css).toContain('.dark {')
})

test('the shadcn color names resolve to Learnly variables, not their own palette', () => {
  expect(css).not.toMatch(/oklch\(/)
  for (const name of ['background', 'foreground', 'card', 'popover', 'secondary', 'muted-foreground', 'destructive', 'input', 'ring', 'primary-foreground', 'accent'])
    expect(theme, name).toMatch(new RegExp(`--color-${name}: var\\(--`))
})

test('the amber and the shadcn accent are different utilities', () => {
  expect(theme).toContain('--color-reward: var(--accent)')
  expect(theme).toContain('--color-accent: var(--tint-info)')
})

test('muted stays the Learnly text gray', () => {
  expect(theme).toContain('--color-muted: var(--muted)')
})
