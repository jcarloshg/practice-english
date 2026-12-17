// @vitest-environment jsdom
import { RouterProvider } from '@tanstack/react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { createTestRouter } from '../../../../router/routes'
import { createWrapper } from '../../../../tests/query-test-utils'
import { ThemeProvider } from '../../../../theme/adapters/ui/ThemeProvider'
import { createFakeWriting } from '../../fake-writing-gateway'

afterEach(cleanup)

const theme = { loadTheme: { execute: () => 'light' as const }, toggleTheme: { execute: () => 'dark' as const } }

async function renderAt(path: string, fake = createFakeWriting()) {
  const router = createTestRouter(path)
  await router.load()
  const Wrapper = createWrapper({ writing: fake.useCases })
  render(
    <Wrapper>
      <ThemeProvider useCases={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Wrapper>,
  )
  return { router, fake }
}

test('/write renders the chat page, not the placeholder', async () => {
  // Arrange / Act
  await renderAt('/write')
  // Assert
  expect(await screen.findByLabelText('Grammar to practice')).toBeTruthy()
  expect(screen.queryByText(/not available yet/)).toBeNull()
})

test('?session opens that practice and starting a new one puts its id in the address', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'future', sentences: [] }] })
  const { router } = await renderAt('/write?session=5', fake)
  // Act / Assert
  expect(await screen.findByText('Grammar: future')).toBeTruthy()
  expect(fake.gateway.getConversation).toHaveBeenCalledWith(5)
  expect(router.state.location.search).toEqual({ session: 5 })
})

test('a bad ?session value is dropped and the latest practice is shown', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'conditionals', sentences: [] }] })
  // Act
  await renderAt('/write?session=abc', fake)
  // Assert
  expect(await screen.findByText('Grammar: conditionals')).toBeTruthy()
  expect(fake.gateway.getLatestConversation).toHaveBeenCalled()
  expect(fake.gateway.getConversation).not.toHaveBeenCalled()
})
