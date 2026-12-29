import type { ModelAnalysis, SavedAnalysis } from '../domain/model-analysis'

/** Rejects with an `Error` whose message can be shown to the learner. */
export interface AnalysisGateway {
  analyse(file: File): Promise<ModelAnalysis>
}

export interface AnalysisStore {
  load(): SavedAnalysis | undefined
  save(saved: SavedAnalysis): void
  clear(): void
}

export interface ModelAnalysisUseCases {
  analyse: { execute(file: File): Promise<SavedAnalysis> }
  saved: { load(): SavedAnalysis | undefined; clear(): void }
}
