import type { SavedAnalysis } from '../domain/model-analysis'
import type { AnalysisStore } from '../ports/model-analysis'

export const ANALYSIS_STORAGE_KEY = 'model-analysis'

/** Keeps the last analysis in the browser. Storage that is blocked, full or damaged counts as nothing saved. */
export class LocalStorageAnalysisStore implements AnalysisStore {
  load() {
    try {
      const saved: Partial<SavedAnalysis> | null = JSON.parse(localStorage.getItem(ANALYSIS_STORAGE_KEY) ?? 'null')
      const complete = typeof saved?.fileName === 'string' && Array.isArray(saved.analysis?.byWord) && Array.isArray(saved.analysis.byLevel) && Array.isArray(saved.analysis.byType) && saved.analysis.overall
      return complete ? (saved as SavedAnalysis) : undefined
    } catch {
      return undefined
    }
  }

  save(saved: SavedAnalysis) {
    try {
      localStorage.setItem(ANALYSIS_STORAGE_KEY, JSON.stringify(saved))
    } catch {
      // The results stay on screen; they are only lost on leaving the page.
    }
  }

  clear() {
    try {
      localStorage.removeItem(ANALYSIS_STORAGE_KEY)
    } catch {
      // Nothing could be saved either.
    }
  }
}
