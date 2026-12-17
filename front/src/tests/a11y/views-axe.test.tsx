// @vitest-environment jsdom
import { RouterProvider } from '@tanstack/react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { ok } from '../../audio-practice/domain/result'
import { createTestRouter } from '../../router/routes'
import { ThemeProvider } from '../../theme/adapters/ui/ThemeProvider'
import { createWrapper } from '../query-test-utils'

expect.extend(matchers)
afterEach(cleanup)

const theme = { loadTheme: { execute: () => 'light' as const }, toggleTheme: { execute: () => 'dark' as const } }
const audio = { id: '1', name: 'Once 01', script: 'Hello world', src: '/o.mp3' }
const useCases = {
  home: {
    getTopWords: { execute: async () => ok([{ word: 'hello', clicks: 3 }]) },
    listAudiosByWord: { execute: async () => ok([{ id: '1', name: 'Once 01' }]) },
  },
  audioManagement: { list: { execute: async () => ok([audio]) } },
  audioPractice: {
    listAudios: { execute: async () => ok([audio]) },
    getAudio: { execute: async () => ok(audio) },
    selectAudio: { execute: async (a: unknown) => ok(a) },
    loadWaveform: { execute: async () => ok([0.5]) },
    pausePractice: { execute: vi.fn() },
    stopPractice: { execute: vi.fn() },
    onSessionChange: () => () => {},
  },
} as never

async function view(path: string) {
  const router = createTestRouter(path)
  await router.load()
  const Wrapper = createWrapper(useCases)
  return render(
    <Wrapper>
      <ThemeProvider useCases={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Wrapper>,
  )
}

test.each([
  ['/home', /hello/],
  ['/manage-audios', /Once 01/],
  ['/listening', /Once 01/],
])('%s has no accessibility violations', async (path, ready) => {
  // Arrange
  const { container } = await view(path)
  await screen.findAllByText(ready)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
