import { readdirSync, readFileSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'

const root = new URL('../../', import.meta.url)

function sources(dir: URL): URL[] {
  return readdirSync(dir).flatMap((entry) => {
    const url = new URL(entry, dir)
    if (statSync(url).isDirectory()) return entry === 'tests' || entry === 'assets' ? [] : sources(new URL(`${entry}/`, dir))
    return /\.(tsx?|css)$/.test(entry) && !/\.test\./.test(entry) && entry !== 'index.css' ? [url] : []
  })
}

test('colors live only in index.css: no hex, rgb or hsl in any other source file (NFR-305)', () => {
  // Arrange / Act / Assert
  for (const url of sources(root)) {
    const text = readFileSync(url, 'utf8').replace(/\[(?:stroke|fill)='#[0-9a-f]+'\]/gi, '')
    expect(text, url.pathname).not.toMatch(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])|\brgba?\(|\bhsla?\(|\boklch\(/)
  }
})

test('the old hand-built helpers are gone from the shared places they replaced (FR-309)', () => {
  const files = sources(root).map((url) => url.pathname)
  expect(files.some((path) => path.endsWith('/audio-management/adapters/ui/Modal.tsx') && readFileSync(path, 'utf8').includes('role="dialog"'))).toBe(false)
})
