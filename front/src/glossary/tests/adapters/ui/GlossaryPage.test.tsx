// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import katex from 'katex'
import { afterEach, expect, test } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { GlossaryPage } from '../../../adapters/ui/GlossaryPage'
import { glossary } from '../../../adapters/ui/terms'

expect.extend(matchers)
afterEach(cleanup)

const search = (value: string) => fireEvent.change(screen.getByLabelText('Search a term'), { target: { value } })

test('every notation is valid LaTeX', () => {
  for (const { notation } of glossary.flatMap((group) => group.terms)) {
    if (notation) expect(() => katex.renderToString(notation, { strict: 'ignore' })).not.toThrow()
  }
})

test('filters terms and explains when none match', () => {
  // Arrange
  render(<GlossaryPage />)
  // Act
  search('bayes')
  // Assert
  expect(screen.getByRole('rowheader', { name: "Bayes' theorem" })).toBeTruthy()
  expect(screen.getAllByRole('rowheader')).toHaveLength(1)
  expect(screen.getByRole('cell', { name: /^1 in 100 people are ill/ })).toBeTruthy()
  search('zzz')
  expect(screen.getByRole('status').textContent).toContain('No terms match')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<GlossaryPage />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
