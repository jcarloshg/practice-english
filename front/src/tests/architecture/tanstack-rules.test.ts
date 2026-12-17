import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { expect, test } from 'vitest'

const src = join(__dirname, '..', '..')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === 'tests' ? [] : files(path)
    return /\.(ts|tsx)$/.test(name) ? [path] : []
  })
}
const all = files(src).map((path) => ({ path: relative(src, path), text: readFileSync(path, 'utf8') }))

test('domain, application and ports import no @tanstack package (TS-010)', () => {
  // Arrange
  const core = all.filter(({ path }) => /(^|\/)(domain|application|ports)\//.test(path))
  // Act
  const offenders = core.filter(({ text }) => text.includes('@tanstack/')).map(({ path }) => path)
  // Assert
  expect(core.length).toBeGreaterThan(0)
  expect(offenders).toEqual([])
})

test('react-router-dom is gone', () => {
  const offenders = all.filter(({ text }) => text.includes('react-router-dom')).map(({ path }) => path)
  expect(offenders).toEqual([])
})

test('QueryClient and the router are created only at the composition root (TS-014)', () => {
  const allowed = ['main.tsx', 'query/create-query-client.ts', 'router/routes.tsx']
  const offenders = all
    .filter(({ text }) => /new QueryClient\(|createRouter\(/.test(text))
    .map(({ path }) => path)
    .filter((path) => !allowed.includes(path))
  expect(offenders).toEqual([])
})

test('query keys come from the key factories, never inline (TS-020)', () => {
  const offenders = all
    .filter(({ path }) => !path.endsWith('-keys.ts'))
    .filter(({ text }) => /queryKey:\s*\[/.test(text))
    .map(({ path }) => path)
  expect(offenders).toEqual([])
})

test('no page fetches inside useEffect (TS-001)', () => {
  const pages = all.filter(({ path }) => /adapters\/ui\/.*\.tsx$/.test(path))
  const offenders = pages
    .filter(({ text }) => /\.(list|getTopWords|listAudiosByWord|listAudios|getAudio|loadWaveform|getConversation|getLatestConversation)\.execute\(/.test(text))
    .map(({ path }) => path)
  expect(offenders).toEqual([])
})
