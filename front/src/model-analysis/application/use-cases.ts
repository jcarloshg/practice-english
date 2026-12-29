import type { AnalysisGateway, AnalysisStore, ModelAnalysisUseCases } from '../ports/model-analysis'

/** A successful analysis is saved until it is cleared. */
export function createModelAnalysisUseCases(gateway: AnalysisGateway, store: AnalysisStore): ModelAnalysisUseCases {
  return {
    analyse: {
      async execute(file) {
        const saved = { fileName: file.name, analysis: await gateway.analyse(file) }
        store.save(saved)
        return saved
      },
    },
    saved: { load: () => store.load(), clear: () => store.clear() },
  }
}
