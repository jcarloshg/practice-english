import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  skill: string
  description: string
  /** The selected word; without one the card names only the skill. */
  word?: string
  /** A skill that already exists links to its page; without it the card is "coming soon". */
  href?: string
  /** Extra content under the description (the Listen card lists audios). */
  children?: ReactNode
}

const cardClass = 'flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-8 min-h-56'

/** Explains one skill for the selected word. A skill not built yet says so with a badge, never with color alone. */
export function SkillCard({ skill, description, word, href, children }: Props) {
  return (
    <li className={cardClass}>
      <h3 className="text-xl leading-snug font-bold text-heading">
        {word ? `${skill} with "${word}"` : skill}
      </h3>
      <p className="text-base text-text">{description}</p>
      {children}
      {href ? (
        <Link to={href} className="inline-flex min-h-11 items-center self-start rounded-xl border border-border px-6 font-semibold text-text hover:bg-bg active:bg-tint-info">
          Open Listening
        </Link>
      ) : (
        <p className="inline-flex items-center gap-2 self-start rounded-full bg-tint-warn px-3 py-1 text-sm font-semibold text-warn-text">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          In development. Coming soon.
        </p>
      )}
    </li>
  )
}
