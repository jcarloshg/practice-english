import type { SentenceSummary } from './writing'

export interface ScoreStats {
  median: number
  /** Sample standard deviation; null with fewer than two scores. */
  std: number | null
}

export interface GrammarStats extends ScoreStats {
  grammar: string
  scored: number
}

export interface PracticeAnalysis {
  total: number
  passed: number
  /** Stats of the best score of each answered sentence; null when none was answered. */
  overall: ScoreStats | null
  /** Weakest median first: what to practice next. */
  byGrammar: GrammarStats[]
}

export function scoreStats(scores: number[]): ScoreStats | null {
  const n = scores.length
  if (n === 0) return null
  const sorted = [...scores].sort((a, b) => a - b)
  const median = (sorted[Math.floor((n - 1) / 2)] + sorted[Math.ceil((n - 1) / 2)]) / 2
  const mean = scores.reduce((sum, score) => sum + score, 0) / n
  const std = n < 2 ? null : Math.sqrt(scores.reduce((sum, score) => sum + (score - mean) ** 2, 0) / (n - 1))
  return { median, std }
}

export function analyse(sentences: SentenceSummary[]): PracticeAnalysis {
  const groups = new Map<string, { grammar: string; scores: number[] }>()
  const all: number[] = []
  for (const { grammar, bestScore } of sentences) {
    if (bestScore === null) continue
    all.push(bestScore)
    const key = grammar.trim().toLowerCase()
    const group = groups.get(key) ?? { grammar: grammar.trim(), scores: [] }
    group.scores.push(bestScore)
    groups.set(key, group)
  }
  return {
    total: sentences.length,
    passed: sentences.filter((sentence) => sentence.status === 'passed').length,
    overall: scoreStats(all),
    byGrammar: [...groups.values()]
      .map(({ grammar, scores }) => ({ grammar, scored: scores.length, ...scoreStats(scores)! }))
      .sort((a, b) => a.median - b.median || a.grammar.localeCompare(b.grammar)),
  }
}
