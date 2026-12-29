import type { ModelAnalysis } from '../domain/model-analysis'

/** Rejects with an `Error` whose message can be shown to the learner. */
export interface AnalysisGateway {
  analyse(file: File): Promise<ModelAnalysis>
}

export interface ModelAnalysisUseCases {
  analyse: { execute(file: File): Promise<ModelAnalysis> }
}
