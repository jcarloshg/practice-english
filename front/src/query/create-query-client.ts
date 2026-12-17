import { QueryClient } from '@tanstack/react-query'

/** Defaults are explicit (TS-021); each hook overrides them per data type. Called only from the composition root. */
export const QUERY_DEFAULTS = { staleTime: 60_000, retry: 2 } as const

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { ...QUERY_DEFAULTS, refetchOnWindowFocus: false },
      mutations: { retry: 0 },
    },
  })
}
