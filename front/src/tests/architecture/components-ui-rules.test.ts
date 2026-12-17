import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// The design rules of the shadcn kit (f16 ADR-002): tokens only, no static shadow, a single focus ring, no feature imports.
const dir = new URL('../../components/ui/', import.meta.url)
const files = readdirSync(dir).filter((name) => name.endsWith('.tsx') && !name.includes('.test.'))
const source = (name: string) => readFileSync(new URL(name, dir), 'utf8')
// Layers that float above the page may have a shadow (CP-052).
const floating = new Set(['dialog', 'alert-dialog', 'popover', 'dropdown-menu', 'select', 'tooltip', 'sheet', 'drawer', 'hover-card', 'menubar', 'context-menu', 'navigation-menu', 'command', 'combobox', 'chart'])
const name = (file: string) => file.replace('.tsx', '')

test('the kit has the components the app uses', () => {
  for (const file of ['button', 'input', 'textarea', 'label', 'native-select', 'card', 'alert', 'skeleton', 'badge', 'table', 'dialog', 'slider', 'toggle', 'switch', 'separator'])
    expect(files, file).toContain(`${file}.tsx`)
})

test('no color value is written in a component: tokens only (UX-092)', () => {
  for (const file of files) {
    // Selectors that match recharts' own default colors are not colors we use.
    const text = source(file).replace(/\[(?:stroke|fill)='#[0-9a-f]+'\]/gi, '')
    expect(text, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/)
    expect(text, file).not.toMatch(/\b(?:bg|text|border)-(?:white|black)\b/)
  }
})

test('shadcn "muted" surface is not used: bg-muted is the text gray in Learnly (ADR-001)', () => {
  for (const file of files) expect(source(file), file).not.toMatch(/(?<![\w-])bg-muted\b/)
})

test('only floating layers have a shadow, and the global focus outline is the only focus ring (CP-052, DS-011)', () => {
  for (const file of files) {
    const text = source(file)
    if (!floating.has(name(file))) expect(text, file).not.toMatch(/(?<![\w-])shadow-(?!none\b|\[0_0_0_)/)
    expect(text, file).not.toMatch(/ring-offset|focus(?:-visible)?:ring-/)
  }
})

test('the kit imports no feature code and no TanStack (FR-313)', () => {
  for (const file of files) {
    const imports = [...source(file).matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1])
    for (const path of imports) {
      expect(path, file).not.toMatch(/^@tanstack\//)
      if (path.startsWith('@/')) expect(path, file).toMatch(/^@\/(components\/ui|lib|hooks)\//)
      if (path.startsWith('.')) expect(path, file).toMatch(/^\.\/[\w-]+$/)
    }
  }
})
