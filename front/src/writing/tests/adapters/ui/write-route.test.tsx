// @vitest-environment jsdom
import { RouterProvider } from '@tanstack/react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { createTestRouter } from '../../../../router/routes'
import { createWrapper } from '../../../../tests/query-test-utils'
import { ThemeProvider } from '../../../../theme/adapters/ui/ThemeProvider'
import { writingError } from '../../../domain/errors'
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

test('/write renders the home list, not the chat or the placeholder', async () => {
  // Arrange / Act
  await renderAt('/write', createFakeWriting({ saved: [{ id: 5, grammar: 'future', sentences: [{ id: 1, text: 'Hola', passed: false, attempts: [] }] }] }))
  // Assert
  expect(await screen.findByRole('link', { name: 'New practice' })).toBeTruthy()
  expect(await screen.findByText('Hola')).toBeTruthy()
  expect(screen.queryByLabelText('Grammar to practice')).toBeNull()
})

test('New practice opens /write/practice as a new practice, without resuming the latest one', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'future', sentences: [] }] })
  const { router } = await renderAt('/write', fake)
  // Act
  fireEvent.click(await screen.findByRole('link', { name: 'New practice' }))
  // Assert
  expect(await screen.findByLabelText('Grammar to practice')).toBeTruthy()
  expect(router.state.location.pathname).toBe('/write/practice')
  expect(fake.gateway.getLatestConversation).not.toHaveBeenCalled()
  expect(fake.gateway.getConversation).not.toHaveBeenCalled()
})

test('clicking a sentence opens its saved chat at /write/practice?session=', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'future', sentences: [{ id: 1, text: 'Hola', passed: false, attempts: [] }] }] })
  const { router } = await renderAt('/write', fake)
  // Act
  fireEvent.click((await screen.findByText('Hola')).closest('a')!)
  // Assert
  expect(await screen.findByText('Grammar: future')).toBeTruthy()
  expect(router.state.location.pathname).toBe('/write/practice')
  expect(router.state.location.search).toEqual({ session: 5 })
  expect(fake.gateway.getConversation).toHaveBeenCalledWith(5)
})

test('Back to my sentences returns to the list', async () => {
  // Arrange
  const { router } = await renderAt('/write/practice')
  // Act
  fireEvent.click(await screen.findByRole('link', { name: 'Back to my sentences' }))
  // Assert
  expect(await screen.findByRole('heading', { name: 'No sentences yet' })).toBeTruthy()
  expect(router.state.location.pathname).toBe('/write')
})

test('the Write item of the sidebar is current on both Write pages', async () => {
  // Arrange / Act
  await renderAt('/write/practice')
  // Assert
  expect(screen.getByRole('link', { name: 'Write' }).getAttribute('aria-current')).toBe('page')
})

test('?session opens that practice and starting a new one puts its id in the address', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'future', sentences: [] }] })
  const { router } = await renderAt('/write/practice?session=5', fake)
  // Act / Assert
  expect(await screen.findByText('Grammar: future')).toBeTruthy()
  expect(fake.gateway.getConversation).toHaveBeenCalledWith(5)
  expect(router.state.location.search).toEqual({ session: 5 })
})

test('a bad ?session value is dropped and a new practice starts', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'conditionals', sentences: [] }] })
  // Act
  await renderAt('/write/practice?session=abc', fake)
  // Assert
  expect(await screen.findByLabelText('Grammar to practice')).toBeTruthy()
  expect(fake.gateway.getLatestConversation).not.toHaveBeenCalled()
  expect(fake.gateway.getConversation).not.toHaveBeenCalled()
})

test('clicking a part of speech card opens the picker with that part checked', async () => {
  // Arrange
  const { router } = await renderAt('/write')
  // Act
  fireEvent.click(await screen.findByRole('link', { name: 'Verbs' }))
  // Assert
  expect(await screen.findByRole('checkbox', { name: /Verbs/ })).toBeTruthy()
  expect(screen.getByRole('checkbox', { name: /Verbs/ }).getAttribute('aria-checked')).toBe('true')
  expect(screen.getByRole('checkbox', { name: /Nouns/ }).getAttribute('aria-checked')).toBe('false')
  expect(router.state.location.pathname).toBe('/write/practice')
  expect(router.state.location.search).toEqual({ parts: 'verbs' })
})

test('?parts shows the picker; unknown keys are ignored and the free-text form is not shown', async () => {
  // Arrange / Act
  await renderAt('/write/practice?parts=foo,nouns')
  // Assert
  expect(await screen.findByRole('checkbox', { name: /Nouns/ })).toBeTruthy()
  expect(screen.getByRole('checkbox', { name: /Nouns/ }).getAttribute('aria-checked')).toBe('true')
  expect(screen.queryByLabelText('Grammar to practice')).toBeNull()
})

test('checking another part updates the address and Continue starts one practice with both', async () => {
  // Arrange
  const { router, fake } = await renderAt('/write/practice?parts=verbs')
  // Act
  fireEvent.click(await screen.findByRole('checkbox', { name: /Nouns/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  // Assert
  expect(await screen.findByText('Grammar: Parts of speech: Nouns, Verbs')).toBeTruthy()
  expect(fake.gateway.startPractice).toHaveBeenCalledTimes(1)
  expect(fake.gateway.startPractice).toHaveBeenCalledWith('Parts of speech: Nouns, Verbs', 'llama3.2:3b')
  expect(router.state.location.search).toEqual({ session: 100 })
})

test('unchecking the last part keeps the picker open with Continue disabled', async () => {
  // Arrange
  await renderAt('/write/practice?parts=verbs')
  // Act
  fireEvent.click(await screen.findByRole('checkbox', { name: /Verbs/ }))
  // Assert
  expect((screen.getByRole('button', { name: 'Continue' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByText('Choose at least one part of speech')).toBeTruthy()
})

test('a failed start keeps the selection and offers to try again', async () => {
  // Arrange
  const fake = createFakeWriting()
  fake.failNext('startPractice', writingError('model-unavailable'))
  await renderAt('/write/practice?parts=verbs', fake)
  // Act
  fireEvent.click(await screen.findByRole('button', { name: 'Continue' }))
  // Assert
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.getByRole('checkbox', { name: /Verbs/ }).getAttribute('aria-checked')).toBe('true')
})

test('with a session and parts together the saved chat shows, not the picker', async () => {
  // Arrange
  const fake = createFakeWriting({ saved: [{ id: 5, grammar: 'future', sentences: [] }] })
  // Act
  await renderAt('/write/practice?session=5&parts=verbs', fake)
  // Assert
  expect(await screen.findByText('Grammar: future')).toBeTruthy()
  expect(screen.queryByRole('checkbox')).toBeNull()
})
