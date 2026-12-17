// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import type { HomeUseCases } from '../home/ports/inbound/use-cases'
import { useUseCases, type AppUseCases } from '../use-cases-context'
import { createWrapper } from './query-test-utils'

test('hooks outside the provider fail with a clear message', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})

  const act = () => renderHook(() => useUseCases())

  expect(act).toThrow('useUseCases must be used inside <UseCasesProvider>')
})

test('hooks inside the provider get the provided use cases', () => {
  const home = {} as HomeUseCases
  const wrapper = createWrapper({ home } as Partial<AppUseCases>)

  const { result } = renderHook(() => useUseCases(), { wrapper })

  expect(result.current.home).toBe(home)
})
