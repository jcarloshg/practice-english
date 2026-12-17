import { BookText, Headphones, Mic, PenLine, type LucideIcon } from 'lucide-react'

/** Presentation config for the four English skills: one source for the nav and the Home cards. */
export interface Skill {
  key: 'write' | 'read' | 'listening' | 'speak'
  label: string
  path: string
  icon: LucideIcon
  /** Full class names so Tailwind can detect them. Skill colors never carry status (DS-005). */
  tag: string
}

export const skills: Skill[] = [
  { key: 'listening', label: 'Listening', path: '/listening', icon: Headphones, tag: 'bg-listening-bg text-listening-fg' },
  { key: 'write', label: 'Write', path: '/write', icon: PenLine, tag: 'bg-write-bg text-write-fg' },
  { key: 'read', label: 'Read', path: '/read', icon: BookText, tag: 'bg-read-bg text-read-fg' },
  { key: 'speak', label: 'Speak', path: '/speak', icon: Mic, tag: 'bg-speak-bg text-speak-fg' },
]
