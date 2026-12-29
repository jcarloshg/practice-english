export interface Stats {
  name: string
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
