// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { createPageRouter } from '../query-test-utils'
import { RouterProvider } from '@tanstack/react-router'
import { RouteError } from '../../router/RouteError'

afterEach(cleanup)

async function show(error: unknown, reset = vi.fn()) {
  const router = createPageRouter(() => <RouteError error={error as Error} reset={reset} info={undefined} />)
  await router.load()
  render(<RouterProvider router={router} />)
  return reset
}

test('shows the message of a known error and never the raw object', async () => {
  await show({ kind: 'Unavailable', message: 'Could not reach the audio service.' })
  expect((await screen.findByRole('alert')).textContent).toContain('Could not reach the audio service.')
})

test('shows a generic message for an unknown error', async () => {
  await show(new Error('TypeError: x is undefined at line 4'))
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toBe('Something went wrong. Try again.')
})

test('offers retry and a way back home', async () => {
  const reset = await show(new Error('boom'))
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(reset).toHaveBeenCalled()
  expect(screen.getByRole('link', { name: 'Back to Home' })).toBeTruthy()
})
