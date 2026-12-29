import { ApiScoreGateway } from './adapters/api-score-gateway'
import type { ModelAnalysisUseCases } from './ports/model-analysis'

// The only place where the model analysis adapters are wired into use cases.
export function createModelAnalysis(): ModelAnalysisUseCases {
  const gateway = new ApiScoreGateway(import.meta.env.VITE_API_URL ?? 'http://localhost:8000')
  return { listScores: { execute: () => gateway.listScores() } }
}
