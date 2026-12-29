// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { createWrapper } from '../../tests/query-test-utils'
import { ModelAnalysisPage } from '../adapters/ui/ModelAnalysisPage'
import type { TranslationScore } from '../domain/model-analysis'

expect.extend(matchers)
afterEach(cleanup)

const score = (word: string, level: string, similarity: number) => ({ word, kind: 'Frequency', level, similarity })
const scores = [score('always', 'hard', 80), score('always', 'easy', 100), score('never', 'easy', 90)]

function renderPage(execute: () => Promise<TranslationScore[]>) {
  const Wrapper = createWrapper({ modelAnalysis: { listScores: { execute } } })
  return render(
    <Wrapper>
      <ModelAnalysisPage />
    </Wrapper>,
  )
}

test('shows the figures and the tables, levels from easy to hard', async () => {
  // Arrange
  const { container } = renderPage(async () => scores)
  // Act
  const table = await screen.findByRole('table', { name: 'By level' })
  // Assert
  expect(within(table).getAllByRole('rowheader').map((h) => h.textContent)).toEqual(['easy', 'hard'])
  expect(screen.getByText('Median similarity').nextSibling!.textContent).toBe('90.00')
  expect(await axe(container)).toHaveNoViolations()
})

test('explains the empty state', async () => {
  // Arrange / Act
  renderPage(async () => [])
  // Assert
  expect(await screen.findByRole('heading', { name: 'No model results yet' })).toBeTruthy()
})

test('offers a retry after a failure', async () => {
  // Arrange
  let calls = 0
  renderPage(async () => {
    if (calls++ === 0) throw new Error('offline')
    return scores
  })
  // Act
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  // Assert
  expect(await screen.findByRole('table', { name: 'By word' })).toBeTruthy()
})
