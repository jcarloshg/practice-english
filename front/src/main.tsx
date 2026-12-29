import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createAudioManagement } from './audio-management/composition'
import { createAudioPractice } from './audio-practice/composition'
import { createHome } from './home/composition'
import { createModelAnalysis } from './model-analysis/composition'
import { createQueryClient } from './query/create-query-client'
import { createAppRouter } from './router/routes'
import { ThemedToaster } from './theme/adapters/ui/ThemedToaster'
import { ThemeProvider } from './theme/adapters/ui/ThemeProvider'
import { createTheme } from './theme/composition'
import { UseCasesProvider } from './use-cases-context'
import { createWriting } from './writing/composition'

// Composition root: the only place that creates the use cases, the query client and the router.
const useCases = {
  home: createHome(),
  audioPractice: createAudioPractice(),
  audioManagement: createAudioManagement(),
  writing: createWriting(),
  modelAnalysis: createModelAnalysis(),
}
const theme = createTheme()
const queryClient = createQueryClient()
const router = createAppRouter()
const Devtools = import.meta.env.DEV ? lazy(() => import('./devtools')) : undefined

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <UseCasesProvider useCases={useCases}>
        <ThemeProvider useCases={theme}>
          <RouterProvider router={router} />
          <ThemedToaster />
        </ThemeProvider>
      </UseCasesProvider>
      {Devtools && (
        <Suspense fallback={null}>
          <Devtools router={router} />
        </Suspense>
      )}
    </QueryClientProvider>
  </StrictMode>,
)
