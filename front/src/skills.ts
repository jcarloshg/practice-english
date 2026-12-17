import { BookText, Headphones, Mic, PenLine, type LucideIcon } from 'lucide-react'

/** Presentation config for the four English skills: one source for the nav and the Home cards. */
export interface Skill {
  key: 'write' | 'read' | 'listening' | 'speak'
  label: string
  path: string
  icon: LucideIcon
  /** Full class names so Tailwind can detect them. Neutral shadcn secondary badge. */
  tag: string
}

export const skills: Skill[] = [
  { key: 'listening', label: 'Listening', path: '/listening', icon: Headphones, tag: 'bg-secondary text-secondary-foreground' },
  { key: 'write', label: 'Write', path: '/write', icon: PenLine, tag: 'bg-secondary text-secondary-foreground' },
  { key: 'read', label: 'Read', path: '/read', icon: BookText, tag: 'bg-secondary text-secondary-foreground' },
  { key: 'speak', label: 'Speak', path: '/speak', icon: Mic, tag: 'bg-secondary text-secondary-foreground' },
]
