// @vitest-environment jsdom
import { cleanup, fireEvent, act, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { axe } from 'vitest-axe'
import * as matchers from 'vitest-axe/matchers'
import { BernoulliExample } from '../../../adapters/ui/BernoulliExample'

expect.extend(matchers)
afterEach(cleanup)

/** The LaTeX source of the steps, which KaTeX keeps beside each typeset formula. */
const stepsTex = () => [...screen.getByRole('list', { name: 'Step by step' }).querySelectorAll('annotation')].map((a) => a.textContent).join(' ')

test('runs the chosen number of trials, clears them when p changes, and cleans', () => {
  // Arrange
  render(<BernoulliExample />)
  const tries = screen.getByLabelText('Number of trials')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run instantly' }))
  // Assert
  expect(screen.getByRole('status').textContent).toContain('in 100 trials')
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '1' } })
  expect(screen.getByRole('status').textContent).toContain('No trials yet')
  fireEvent.change(tries, { target: { value: '3' } })
  fireEvent.click(screen.getByRole('button', { name: 'Run instantly' }))
  expect(screen.getByRole('status').textContent).toContain('3 successes in 3 trials')
  // one header row and one row per trial
  expect(within(screen.getByRole('region', { name: 'All trials' })).getAllByRole('row')).toHaveLength(4)
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('observed 1.00, 3 of 3 trials')
  fireEvent.click(screen.getByRole('button', { name: 'Clean' }))
  fireEvent.click(screen.getByRole('button', { name: 'Clear trials' }))
  expect(screen.getByRole('status').textContent).toContain('No trials yet')
})

test('applies the formula to the typed p and rejects invalid input', () => {
  // Arrange
  render(<BernoulliExample />)
  const p = screen.getByLabelText('Probability of success (p)')
  // Act
  fireEvent.change(p, { target: { value: '0.2' } })
  // Assert
  expect(screen.getAllByRole('cell').map((cell) => cell.textContent)).toContain('P(X = x) = pˣ · (1 − p)¹⁻ˣ\np¹ · (1 − p)⁰\n= 0.2¹ · 0.8⁰\n= 0.2 · 1\n= 0.2')
  expect(screen.getAllByRole('cell').map((cell) => cell.textContent)).toContain('P(X = x) = pˣ · (1 − p)¹⁻ˣ\np⁰ · (1 − p)¹\n= 0.2⁰ · 0.8¹\n= 1 · 0.8\n= 0.8')
  fireEvent.change(p, { target: { value: '2' } })
  expect(screen.getByRole('alert').textContent).toContain('from 0 to 1')
  expect((screen.getByRole('button', { name: 'Run instantly' }) as HTMLButtonElement).disabled).toBe(true)
})

test('Run adds one trial every second, and Prev and Next step through them', () => {
  // Arrange
  vi.useFakeTimers()
  render(<BernoulliExample />)
  fireEvent.change(screen.getByLabelText('Number of trials'), { target: { value: '3' } })
  const status = () => screen.getByRole('status').textContent
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run' }))
  // Assert
  expect(status()).toContain('in 1 trial.')
  act(() => vi.advanceTimersByTime(1000))
  expect(status()).toContain('in 2 trials')
  act(() => vi.advanceTimersByTime(1000))
  expect(status()).toContain('in 3 trials')
  const all = status()
  fireEvent.click(screen.getByRole('button', { name: 'Prev' }))
  expect(status()).toContain('in 2 trials')
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(status()).toBe(all)
  fireEvent.click(screen.getByRole('button', { name: 'Run' }))
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
  act(() => vi.advanceTimersByTime(2000))
  expect(status()).toContain('in 4 trials')
  vi.useRealTimers()
})

test('each trial shows the random number behind its result', () => {
  // Arrange
  render(<BernoulliExample />)
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '0.3' } })
  fireEvent.change(screen.getByLabelText('Number of trials'), { target: { value: '50' } })
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run instantly' }))
  // Assert
  const rows = within(screen.getByRole('region', { name: 'All trials' })).getAllByRole('row').slice(1)
  for (const row of rows) {
    const [, x, draw] = within(row).getAllByRole('cell')
    expect(Number(draw.textContent) < 0.3).toBe(x.textContent === '1')
  }
})

test('shows the observed probability as count over trials', () => {
  // Arrange
  render(<BernoulliExample />)
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '1' } })
  fireEvent.change(screen.getByLabelText('Number of trials'), { target: { value: '4' } })
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run instantly' }))
  // Assert
  expect(screen.getByRole('cell', { name: '4 / 4 = 1' })).toBeTruthy()
  expect(screen.getByRole('cell', { name: '0 / 4 = 0' })).toBeTruthy()
  expect(screen.getByText('1 · 0 = 0')).toBeTruthy()
})

test('beats only the values that changed', () => {
  // Arrange
  const { container } = render(<BernoulliExample />)
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '1' } })
  const beating = () => [...container.querySelectorAll('[data-beat]')].map((element) => element.textContent)
  expect(beating()).not.toContain('—')
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  // Assert
  expect(beating()).toContain('1 / 1 = 1')
  expect(beating()).toContain('0 / 1 = 0')
  expect(beating()).not.toContain('μ = 0.5')
})

test('Clean asks first, and Cancel keeps the trials', () => {
  // Arrange
  render(<BernoulliExample />)
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Clean' }))
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  // Assert
  expect(screen.getByRole('status').textContent).toContain('in 1 trial')
})

test('works out both outcomes step by step', () => {
  // Arrange
  render(<BernoulliExample />)
  // Act
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '0.3' } })
  // Assert
  const steps = stepsTex()
  expect(steps).toContain('1 - p &= 0.7')
  expect(steps).toContain('P(X = 1) = 0.3')
  expect(steps).toContain('P(X = 0) = 0.7')
  expect(steps).toContain('\\boxed{0.3 + 0.7 = 1}')
})

test('compares the observed share with p in the steps', () => {
  // Arrange
  render(<BernoulliExample />)
  fireEvent.change(screen.getByLabelText('Probability of success (p)'), { target: { value: '1' } })
  fireEvent.change(screen.getByLabelText('Number of trials'), { target: { value: '4' } })
  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Run instantly' }))
  // Assert
  expect(stepsTex()).toContain('\\hat{p} &= \\frac{4}{4} = 1')
  expect(stepsTex()).toContain('s^2 &=')
})

test('has no accessibility violations', async () => {
  // Arrange
  const { container } = render(<BernoulliExample />)
  // Act
  const results = await axe(container)
  // Assert
  expect(results).toHaveNoViolations()
})
