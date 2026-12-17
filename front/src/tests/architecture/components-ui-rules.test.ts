import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// The shadcn kit is stock (f18): it only has to exist and stay free of feature code and TanStack.
const dir = new URL('../../components/ui/', import.meta.url)
const files = readdirSync(dir).filter((name) => name.endsWith('.tsx') && !name.includes('.test.'))
const source = (name: string) => readFileSync(new URL(name, dir), 'utf8')

test('the kit has the components the app uses', () => {
  for (const file of ['button', 'input', 'textarea', 'label', 'native-select', 'card', 'alert', 'skeleton', 'badge', 'table', 'dialog', 'slider', 'toggle', 'switch', 'separator'])
    expect(files, file).toContain(`${file}.tsx`)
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
