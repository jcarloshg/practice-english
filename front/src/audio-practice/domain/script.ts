export type ScriptToken = { kind: 'word'; text: string; word: string } | { kind: 'text'; text: string }

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu

/** Lowercase, without edge punctuation; inner apostrophes and hyphens stay. */
export function normalizeWord(raw: string): string {
  return (raw.match(WORD)?.[0] ?? '').toLowerCase().replace('’', "'")
}

/** Splits a script into clickable words and the plain text between them. */
export function splitScript(script: string): ScriptToken[] {
  const tokens: ScriptToken[] = []
  let last = 0
  for (const match of script.matchAll(WORD)) {
    if (match.index > last) tokens.push({ kind: 'text', text: script.slice(last, match.index) })
    tokens.push({ kind: 'word', text: match[0], word: normalizeWord(match[0]) })
    last = match.index + match[0].length
  }
  if (last < script.length) tokens.push({ kind: 'text', text: script.slice(last) })
  return tokens
}
