import { scoreStats, type ScoreStats } from '../../writing/domain/analysis'

export interface TranslationScore {
  word: string
  kind: string
  level: string
  similarity: number
}

export interface GroupStats extends ScoreStats {
  name: string
}

export interface ModelAnalysis {
  total: number
  overall: ScoreStats
  /** Easy, medium, hard. */
  byLevel: GroupStats[]
  /** Highest median first. */
  byType: GroupStats[]
  byWord: GroupStats[]
}

const LEVELS = ['easy', 'medium', 'hard']

function group(scores: TranslationScore[], key: 'level' | 'kind' | 'word'): GroupStats[] {
  const groups = new Map<string, number[]>()
  for (const score of scores) groups.set(score[key], [...(groups.get(score[key]) ?? []), score.similarity])
  return [...groups].map(([name, values]) => ({ name, ...scoreStats(values)! }))
}

/** Null when there are no scores. */
export function analyseModel(scores: TranslationScore[]): ModelAnalysis | null {
  const overall = scoreStats(scores.map((score) => score.similarity))
  if (overall === null) return null
  const byMedian = (a: GroupStats, b: GroupStats) => b.median - a.median || a.name.localeCompare(b.name)
  return {
    total: scores.length,
    overall,
    byLevel: group(scores, 'level').sort((a, b) => LEVELS.indexOf(a.name) - LEVELS.indexOf(b.name)),
    byType: group(scores, 'kind').sort(byMedian),
    byWord: group(scores, 'word').sort(byMedian),
  }
}
