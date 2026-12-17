// @vitest-environment jsdom
import { RouterProvider } from '@tanstack/react-router'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { ok } from '../../audio-practice/domain/result'
import { ThemeProvider } from '../../theme/adapters/ui/ThemeProvider'
import { createTestRouter } from '../../router/routes'
import { createWrapper } from '../query-test-utils'

afterEach(cleanup)

const theme = { loadTheme: { execute: () => 'light' as const }, toggleTheme: { execute: () => 'dark' as const } }
const audio = { id: '3', name: 'Once 03', src: '/o.mp3' }
const getAudio = vi.fn(async () => ok(audio))
const useCases = {
  home: {
    getTopWords: { execute: async () => ok([]) },
    listAudiosByWord: { execute: async () => ok([]) },
  },
  audioManagement: { list: { execute: async () => ok([]) } },
  audioPractice: {
    listAudios: { execute: async () => ok([audio]) },
    getAudio: { execute: getAudio },
    selectAudio: { execute: async (a: unknown) => ok(a) },
    loadWaveform: { execute: async () => ok([0.5]) },
    pausePractice: { execute: vi.fn() },
    stopPractice: { execute: vi.fn() },
    onSessionChange: () => () => {},
  },
} as never

async function open(path: string) {
  const router = createTestRouter(path)
  await router.load()
  const Wrapper = createWrapper(useCases)
  render(
    <Wrapper>
      <ThemeProvider useCases={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Wrapper>,
  )
  return router
}

test('/ redirects to /home', async () => {
  const router = await open('/')
  expect(router.state.location.pathname).toBe('/home')
})

test('/talk redirects to /speak', async () => {
  const router = await open('/talk')
  expect(router.state.location.pathname).toBe('/speak')
})

test('/listening?audio=3 passes the typed audio id to the page', async () => {
  const router = await open('/listening?audio=3')
  await waitFor(() => expect(getAudio).toHaveBeenCalledWith('3'))
  expect(router.state.location.search).toEqual({ audio: '3' })
})

test('an unknown address shows the not-found page with a link home', async () => {
  await open('/nope')
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy()
  expect(screen.getAllByRole('link', { name: /Home$/ }).length).toBeGreaterThan(0)
})

test('the back button returns to the previous page', async () => {
  const router = await open('/home')
  await router.navigate({ to: '/manage-audios' })
  router.history.back()
  await waitFor(() => expect(router.state.location.pathname).toBe('/home'))
})

test('moves the focus to the content after a navigation', async () => {
  const router = await open('/home')
  await router.navigate({ to: '/manage-audios' })
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('main')))
})
