export type PartKey =
  | 'nouns'
  | 'pronouns'
  | 'verbs'
  | 'adjectives'
  | 'adverbs'
  | 'prepositions'
  | 'conjunctions'
  | 'determiners'
  | 'interjections'

export interface PartOfSpeech {
  key: PartKey
  name: string
  /** The software analogy. */
  analogy: string
  /** What the part does in a sentence. */
  role: string
  examples: string[]
}

/** The nine parts of speech, in the order of the study table. */
export const PARTS_OF_SPEECH: readonly PartOfSpeech[] = [
  {
    key: 'nouns',
    name: 'Nouns',
    analogy: 'Objects / Data Types',
    role: 'Names entities, people, places, systems, or abstract concepts.',
    examples: ['server', 'pipeline', 'latency', 'Adrian', 'bug', 'architecture'],
  },
  {
    key: 'pronouns',
    name: 'Pronouns',
    analogy: 'Pointers / References',
    role: 'Replaces a noun to avoid redundant memory/text allocation.',
    examples: ['it', 'they', 'we', 'this', 'which', 'who'],
  },
  {
    key: 'verbs',
    name: 'Verbs',
    analogy: 'Functions / Methods',
    role: 'Executes actions, state changes, or links states.',
    examples: ['deploy', 'merge', 'phase out', 'sign off', 'run', 'is'],
  },
  {
    key: 'adjectives',
    name: 'Adjectives',
    analogy: 'Object Properties / Attributes',
    role: 'Modifies or describes a noun or pronoun.',
    examples: ['scalable', 'asynchronous', 'legacy', 'broken', 'fast'],
  },
  {
    key: 'adverbs',
    name: 'Adverbs',
    analogy: 'Execution Flags / Modifiers',
    role: 'Modifies verbs, adjectives, or other adverbs (how, when, where, how much).',
    examples: ['gracefully', 'asynchronously', 'yesterday', 'very', 'thoroughly'],
  },
  {
    key: 'prepositions',
    name: 'Prepositions',
    analogy: 'Routing & Relationship Operators',
    role: 'Links nouns/pronouns to other words, showing direction, time, or location.',
    examples: ['to', 'on', 'in', 'through', 'between', 'prior to'],
  },
  {
    key: 'conjunctions',
    name: 'Conjunctions',
    analogy: 'Logical Gates / Pipe Operators',
    role: 'Connects words, phrases, or clauses (AND, OR, IF, WHILE).',
    examples: ['and', 'but', 'so', 'because', 'although', 'while'],
  },
  {
    key: 'determiners',
    name: 'Determiners (incl. Articles)',
    analogy: 'Access Modifiers / Quantifiers',
    role: 'Precedes a noun to specify reference, ownership, or quantity.',
    examples: ['the', 'a', 'an', 'my', 'this', 'every', 'three', 'some'],
  },
  {
    key: 'interjections',
    name: 'Interjections',
    analogy: 'Console Logs / System Alerts',
    role: 'Expresses sudden emotion, reaction, or conversational fillers; syntactically independent.',
    examples: ['Oh!', 'Nice!', 'Well', 'Hey', 'Oops', 'Great!'],
  },
]

const KEYS = new Set<string>(PARTS_OF_SPEECH.map((part) => part.key))

/** The parts named in a URL value (`"nouns,verbs"` or a list): known and unique keys only, in table order. */
export function parseParts(raw: unknown): PartKey[] {
  const items = typeof raw === 'string' ? raw.split(',') : Array.isArray(raw) ? raw : []
  const wanted = new Set(items.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter((item) => KEYS.has(item)))
  return PARTS_OF_SPEECH.filter((part) => wanted.has(part.key)).map((part) => part.key)
}

/** The grammar text sent to start a practice. Built only from the catalog, never from URL text. */
export function grammarOfParts(keys: readonly PartKey[]): string {
  const names = PARTS_OF_SPEECH.filter((part) => keys.includes(part.key)).map((part) => part.name)
  return `Parts of speech: ${names.join(', ')}`
}
