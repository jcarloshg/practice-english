// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { createWrapper } from '../../tests/query-test-utils'
import { ModelAnalysisPage } from '../adapters/ui/ModelAnalysisPage'
import type { ModelAnalysis } from '../domain/model-analysis'

expect.extend(matchers)
afterEach(cleanup)

const row = (name: string) => ({ name, median: 90, std: null })
const result: ModelAnalysis = { total: 1, overall: row('all sentences'), byLevel: [row('easy')], byType: [row('Frequency')], byWord: [row('always')] }
const file = new File(['x'], 'words.csv', { type: 'text/csv' })

function renderPage(execute: (file: File) => Promise<ModelAnalysis>) {
  const Wrapper = createWrapper({ modelAnalysis: { analyse: { execute } } })
  return render(
    <Wrapper>
      <ModelAnalysisPage />
    </Wrapper>,
  )
}
const send = () => {
  fireEvent.change(screen.getByLabelText('CSV file with the results'), { target: { files: [file] } })
  fireEvent.click(screen.getByRole('button', { name: 'Analyse file' }))
}

test('sends the chosen file and shows the results', async () => {
  // Arrange
  const execute = vi.fn(async () => result)
  const { container } = renderPage(execute)
  expect((screen.getByRole('button', { name: 'Analyse file' }) as HTMLButtonElement).disabled).toBe(true)
  // Act
  send()
  const table = await screen.findByRole('table', { name: 'By word' })
  // Assert
  expect(execute).toHaveBeenCalledWith(file)
  expect(within(table).getByRole('rowheader', { name: 'always' })).toBeTruthy()
  expect(await axe(container)).toHaveNoViolations()
})

test('shows why the file was rejected', async () => {
  // Arrange
  renderPage(async () => {
    throw new Error('The file has no similarity scores.')
  })
  // Act
  send()
  // Assert
  expect(await screen.findByText('The file has no similarity scores.')).toBeTruthy()
})
