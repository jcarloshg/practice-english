// @vitest-environment jsdom
import { RouterProvider } from '@tanstack/react-router'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { createPageRouter, createWrapper } from '../../../../tests/query-test-utils'
import { AnalysisPage } from '../../../adapters/ui/AnalysisPage'
import { writingError } from '../../../domain/errors'

expect.extend(matchers)
afterEach(cleanup)

const row = { id: 1, sessionId: 1, text: 't', grammar: 'past simple', status: 'passed', attemptsCount: 1, model: null, createdAt: '', bestScore: 92 }

function renderPage(execute: () => Promise<unknown>) {
  const Wrapper = createWrapper({ writing: { listSentences: { execute } } as never })
  return render(
    <Wrapper>
      <RouterProvider router={createPageRouter(AnalysisPage)} />
    </Wrapper>,
  )
}

test('shows the figures and a row per grammar, without accessibility violations', async () => {
  // Arrange
  const { container } = renderPage(async () => ({ ok: true, value: [row] }))
  // Act
  const table = await screen.findByRole('table', { name: 'By grammar, weakest first' })
  // Assert
  expect(within(table).getByRole('rowheader', { name: 'past simple' })).toBeTruthy()
  expect(screen.getByText('Median score').nextSibling!.textContent).toBe('92')
  expect(await axe(container)).toHaveNoViolations()
})

test('explains the empty state', async () => {
  // Arrange / Act
  renderPage(async () => ({ ok: true, value: [] }))
  // Assert
  expect(await screen.findByRole('heading', { name: 'Nothing to analyse yet' })).toBeTruthy()
})

test('offers a retry after a failure', async () => {
  // Arrange
  let calls = 0
  renderPage(async () => (calls++ === 0 ? { ok: false, error: writingError('network') } : { ok: true, value: [row] }))
  // Act
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  // Assert
  expect(await screen.findByRole('table')).toBeTruthy()
})
