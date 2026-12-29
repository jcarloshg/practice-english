export interface Stats {
  name: string
  /** Sentences in the group. */
  count: number
  median: number
  /** Sample standard deviation; null with a single score. */
  std: number | null
}

export interface ModelAnalysis {
  total: number
  overall: Stats
  byLevel: Stats[]
  byType: Stats[]
  byWord: Stats[]
}

/** The last analysis and the file it came from. */
export interface SavedAnalysis {
  fileName: string
  analysis: ModelAnalysis
}
