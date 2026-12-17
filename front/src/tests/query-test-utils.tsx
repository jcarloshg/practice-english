import { createMemoryHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { UseCasesProvider, type AppUseCases } from '../use-cases-context'

/** A new client per test, with retries off so failures show at once (TS-050). */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
}

export function createWrapper(useCases: Partial<AppUseCases> = {}, client = createTestQueryClient()) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <UseCasesProvider useCases={useCases as AppUseCases}>{children}</UseCasesProvider>
      </QueryClientProvider>
    )
  }
}

/** A router that renders one page at `/`, for page tests that contain links. */
export function createPageRouter(Page: () => ReactNode) {
  const root = createRootRoute()
  const index = createRoute({ getParentRoute: () => root, path: '/', component: Page })
  return createRouter({ routeTree: root.addChildren([index]), history: createMemoryHistory({ initialEntries: ['/'] }) })
}
