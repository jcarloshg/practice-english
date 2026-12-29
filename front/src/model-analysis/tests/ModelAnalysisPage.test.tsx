// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { createWrapper } from '../../tests/query-test-utils'
import { LocalStorageAnalysisStore } from '../adapters/local-storage-analysis-store'
import { createModelAnalysisUseCases } from '../application/use-cases'
import { ModelAnalysisPage } from '../adapters/ui/ModelAnalysisPage'
import type { ModelAnalysis } from '../domain/model-analysis'

expect.extend(matchers)
afterEach(() => {
  cleanup()
  localStorage.clear()
})

const row = (name: string) => ({ name, count: 7, median: 90, std: null })
const result: ModelAnalysis = { total: 1, overall: row('all sentences'), byLevel: [row('easy')], byType: [row('Frequency')], byWord: [row('always')] }
const file = new File(['x'], 'words.csv', { type: 'text/csv' })

function renderPage(analyse: (file: File) => Promise<ModelAnalysis>) {
  const modelAnalysis = createModelAnalysisUseCases({ analyse }, new LocalStorageAnalysisStore())
  const Wrapper = createWrapper({ modelAnalysis })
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
  const levels = screen.getByRole('table', { name: 'By level' })
  expect(within(levels).getByRole('columnheader', { name: 'Items' })).toBeTruthy()
  expect(within(levels).getByRole('cell', { name: '7' })).toBeTruthy()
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

test('sorts, filters and pages a table', async () => {
  // Arrange
  const byWord = Array.from({ length: 11 }, (_, index) => ({ name: `word${index + 1}`, count: 1, median: index, std: null }))
  renderPage(async () => ({ ...result, byWord }))
  send()
  const table = await screen.findByRole('table', { name: 'By word' })
  const names = () => within(table).queryAllByRole('rowheader').map((cell) => cell.textContent)
  const pages = screen.getByRole('navigation', { name: 'By word pages' })
  // Act and assert: ten rows a page
  expect(names()).toHaveLength(10)
  fireEvent.click(within(pages).getByRole('button', { name: 'Next' }))
  expect(names()).toEqual(['word11'])
  // Act and assert: sorting
  fireEvent.click(within(pages).getByRole('button', { name: 'Previous' }))
  const median = within(table).getByRole('button', { name: 'Median' })
  fireEvent.click(median)
  fireEvent.click(median)
  expect(names()[0]).toBe('word11')
  // Act and assert: filtering, down to the empty state
  const filter = screen.getByLabelText('Filter by word')
  fireEvent.change(filter, { target: { value: 'word3' } })
  expect(names()).toEqual(['word3'])
  fireEvent.change(filter, { target: { value: 'nothing' } })
  expect(within(table).getByText('No results. Change the filter to see rows.')).toBeTruthy()
})

test('keeps the results until another file is chosen or the analysis is cleaned', async () => {
  // Arrange
  const execute = vi.fn(async () => result)
  renderPage(execute)
  send()
  await screen.findByRole('table', { name: 'By word' })
  // Act and assert: leaving the page and coming back
  cleanup()
  renderPage(execute)
  expect(screen.getByRole('table', { name: 'By word' })).toBeTruthy()
  expect(screen.getByText('Results for words.csv')).toBeTruthy()
  // Act and assert: cleaning
  fireEvent.click(screen.getByRole('button', { name: 'Clean analysis' }))
  expect(screen.queryByRole('table')).toBeNull()
  cleanup()
  renderPage(execute)
  expect(screen.queryByRole('table')).toBeNull()
  // Act and assert: choosing another file
  send()
  await screen.findByRole('table', { name: 'By word' })
  fireEvent.change(screen.getByLabelText('CSV file with the results'), { target: { files: [new File(['y'], 'other.csv')] } })
  expect(screen.queryByRole('table')).toBeNull()
  expect(localStorage.length).toBe(0)
})

test('charts the words that have a deviation', async () => {
  // Arrange
  const byWord = [{ name: 'always', count: 3, median: 90, std: 4 }, { name: 'never', count: 3, median: 80, std: 9 }]
  const { container } = renderPage(async () => ({ ...result, byWord, byLevel: byWord }))
  // Act
  send()
  // Assert
  expect(await screen.findByRole('region', { name: 'Median and deviation by word' })).toBeTruthy()
  expect(screen.getByRole('region', { name: 'Median and deviation by level' })).toBeTruthy()
  expect(await axe(container)).toHaveNoViolations()
})
