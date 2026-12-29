import { ApiAnalysisGateway } from './adapters/api-analysis-gateway'
import { LocalStorageAnalysisStore } from './adapters/local-storage-analysis-store'
import { createModelAnalysisUseCases } from './application/use-cases'
import type { ModelAnalysisUseCases } from './ports/model-analysis'

// The only place where the model analysis adapters are wired into use cases.
export function createModelAnalysis(): ModelAnalysisUseCases {
  const gateway = new ApiAnalysisGateway(import.meta.env.VITE_API_URL ?? 'http://localhost:8000')
  return createModelAnalysisUseCases(gateway, new LocalStorageAnalysisStore())
}
