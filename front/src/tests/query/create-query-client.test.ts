import { expect, test } from 'vitest'
import { createQueryClient, QUERY_DEFAULTS } from '../../query/create-query-client'

test('query client has explicit staleTime and retry defaults', () => {
  const client = createQueryClient()

  const { queries, mutations } = client.getDefaultOptions()

  expect(queries?.staleTime).toBe(QUERY_DEFAULTS.staleTime)
  expect(queries?.retry).toBe(QUERY_DEFAULTS.retry)
  expect(mutations?.retry).toBe(0)
})
