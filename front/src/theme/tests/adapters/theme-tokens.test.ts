/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// vitest runs from front/
const css = readFileSync('src/index.css', 'utf8')

function tokens(block: string): Record<string, string> {
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]]))
}

const light = tokens(css.slice(css.indexOf(':root {'), css.indexOf('.dark {')))
const dark = { ...light, ...tokens(css.slice(css.indexOf('.dark {'), css.indexOf('@theme')))}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const textPairs = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['heading', 'bg'],
  ['heading', 'surface'],
  ['muted', 'bg'],
  ['muted', 'surface'],
  ['onprimary', 'primary'],
  ['primary-text', 'tint-primary'],
  ['text', 'tint-info'],
  ['warn-text', 'tint-warn'],
  ['success-text', 'success-bg'],
  ['error-text', 'error-bg'],
]
const componentPairs = [
  ['primary', 'bg'],
  ['primary', 'surface'],
]

for (const [name, theme] of [['light', light], ['dark', dark]] as const) {
  test(`${name} theme text pairs reach 4.5:1`, () => {
    // Arrange
    const pairs = textPairs
    // Act
    const ratios = pairs.map(([fg, bg]) => [fg, bg, ratio(theme[fg], theme[bg])] as const)
    // Assert
    for (const [fg, bg, value] of ratios) expect(value, `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5)
  })

  test(`${name} theme component pairs reach 3:1`, () => {
    // Arrange
    const pairs = componentPairs
    // Act
    const ratios = pairs.map(([fg, bg]) => [fg, bg, ratio(theme[fg], theme[bg])] as const)
    // Assert
    for (const [fg, bg, value] of ratios) expect(value, `${fg} on ${bg}`).toBeGreaterThanOrEqual(3)
  })
}

test('respects reduced motion', () => {
  // Arrange
  const text = css
  // Act
  const found = text.includes('prefers-reduced-motion: reduce')
  // Assert
  expect(found).toBe(true)
})
