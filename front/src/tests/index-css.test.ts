/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// vitest runs from front/
const css = readFileSync('src/index.css', 'utf8')
const root = css.slice(css.indexOf(':root {'), css.indexOf('.dark {'))
const dark = css.slice(css.indexOf('.dark {'), css.indexOf('@theme'))

const lightValues: Record<string, string> = {
  bg: '#f8fafc', surface: '#ffffff', border: '#e2e8f0', text: '#334155', muted: '#64748b', heading: '#0f172a',
  primary: '#166534', onprimary: '#ffffff', 'primary-text': '#14532d', 'primary-btn-text': '#14532d',
  accent: '#f59e0b', 'tint-primary': '#dcfce7', 'tint-info': '#e0f2fe', 'tint-warn': '#ffedd5', 'warn-text': '#9a3412',
  success: '#22c55e', error: '#ef4444',
  'write-bg': '#eef2ff', 'write-fg': '#3730a3', 'write-bar': '#4f46e5',
  'read-bg': '#ccfbf1', 'read-fg': '#115e59', 'read-bar': '#14b8a6',
  'listening-bg': '#fef3c7', 'listening-fg': '#92400e', 'listening-bar': '#f59e0b',
  'speak-bg': '#fce7f3', 'speak-fg': '#9d174d', 'speak-bar': '#ec4899',
}
const darkValues: Record<string, string> = {
  bg: '#0f172a', surface: '#1e293b', border: '#334155', text: '#cbd5e1', muted: '#94a3b8', heading: '#f8fafc',
  primary: '#4ade80', onprimary: '#052e16', 'primary-text': '#bbf7d0', 'primary-btn-text': '#052e16',
  accent: '#fbbf24', 'tint-primary': '#14532d', 'tint-info': '#0c4a6e', 'tint-warn': '#431407', 'warn-text': '#fdba74',
  'write-bg': '#312e81', 'write-fg': '#c7d2fe', 'write-bar': '#818cf8',
  'read-bg': '#134e4a', 'read-fg': '#99f6e4', 'read-bar': '#2dd4bf',
  'listening-bg': '#451a03', 'listening-fg': '#fde68a', 'listening-bar': '#fbbf24',
  'speak-bg': '#500724', 'speak-fg': '#fbcfe8', 'speak-bar': '#f472b6',
}

for (const [name, block, values] of [['light', root, lightValues], ['dark', dark, darkValues]] as const) {
  test(`defines every schema token with its ${name} value`, () => {
    // Arrange
    const expected = Object.entries(values)
    // Act
    const missing = expected.filter(([token, value]) => !new RegExp(`--${token}:\\s*${value};`, 'i').test(block))
    // Assert
    expect(missing).toEqual([])
  })
}

test('shows a 3px primary focus outline', () => {
  // Arrange
  const rule = css.slice(css.indexOf(':focus-visible'))
  // Act
  const found = /outline:\s*3px solid var\(--primary\)/.test(rule)
  // Assert
  expect(found).toBe(true)
})

test('uses the system font stack', () => {
  // Arrange / Act
  const found = /--font-sans:\s*system-ui/.test(css)
  // Assert
  expect(found).toBe(true)
})
