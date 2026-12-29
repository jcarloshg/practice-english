import { createContext, useContext, type ReactNode } from 'react'
import type { AudioManagementUseCases } from './audio-management/ports/inbound/use-cases'
import type { AudioPracticeUseCases } from './audio-practice/ports/inbound/use-cases'
import type { HomeUseCases } from './home/ports/inbound/use-cases'
import type { ModelAnalysisUseCases } from './model-analysis/ports/model-analysis'
import type { WritingUseCases } from './writing/ports/inbound/use-cases'

export interface AppUseCases {
  home: HomeUseCases
  audioPractice: AudioPracticeUseCases
  audioManagement: AudioManagementUseCases
  writing: WritingUseCases
  modelAnalysis: ModelAnalysisUseCases
}

const UseCasesContext = createContext<AppUseCases | undefined>(undefined)

/** Query hooks read the use cases from here; the composition root provides them. */
export function UseCasesProvider({ useCases, children }: { useCases: AppUseCases; children: ReactNode }) {
  return <UseCasesContext.Provider value={useCases}>{children}</UseCasesContext.Provider>
}

// oxlint-disable-next-line react/only-export-components -- the hook and its provider belong together
export function useUseCases(): AppUseCases {
  const useCases = useContext(UseCasesContext)
  if (!useCases) throw new Error('useUseCases must be used inside <UseCasesProvider>')
  return useCases
}
