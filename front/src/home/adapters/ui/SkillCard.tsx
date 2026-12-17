import { Button } from '@/components/ui/button'
import { Clock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { skills } from '../../../skills'

interface Props {
  /** The card title: the action for the skill (Listen, Write, Read, Speak). */
  skill: string
  /** Which skill color and icon the tag uses. */
  kind: 'write' | 'read' | 'listening' | 'speak'
  description: string
  /** The selected word; without one the card names only the skill. */
  word?: string
  /** A skill that already exists links to its page; without it the card is "coming soon". */
  href?: '/listening'
  /** Extra content under the description (the Listen card lists audios). */
  children?: ReactNode
}

const cardClass = 'flex flex-col gap-4 rounded-xl border bg-card text-card-foreground shadow-sm p-4 sm:p-8 min-h-56'

/** Explains one skill for the selected word. A skill not built yet says so with a badge, never with color alone. */
export function SkillCard({ skill, kind, description, word, href, children }: Props) {
  const { icon: Icon, label, tag } = skills.find((s) => s.key === kind)!
  return (
    <li className={cardClass}>
      <span className={`inline-flex items-center gap-2 self-start rounded-lg px-3 py-1 text-xs font-bold ${tag}`}>
        <Icon size={16} aria-hidden="true" />
        {label}
      </span>
      <h3 className="text-xl leading-snug font-bold text-foreground">
        {word ? `${skill} with "${word}"` : skill}
      </h3>
      <p className="text-base text-foreground">{description}</p>
      {children}
      {href ? (
        <Button asChild variant="outline" className="self-start">
          <Link to={href}>Open Listening</Link>
        </Button>
      ) : (
        <p className="inline-flex items-center gap-2 self-start rounded-full bg-muted px-3 py-1 text-sm font-semibold text-foreground">
          <Clock size={16} aria-hidden="true" className="shrink-0" />
          In development. Coming soon.
        </p>
      )}
    </li>
  )
}
