import { Beat } from './Beat'

/** A calculation shown as numbered steps, side by side on wide screens. */
export function StepList({ steps, className }: { steps: { title: string; lines: string[] }[]; className: string }) {
  return (
    <ol aria-label="Step by step" className={`grid grid-cols-1 gap-6 text-base sm:grid-cols-2 ${className}`}>
      {steps.map(({ title, lines }, index) => (
        <li key={title} className="flex flex-col gap-1">
          <h3 className="font-bold">
            {index + 1}. {title}
          </h3>
          <p className="tabular-nums">
            <Beat>{lines.join('\n')}</Beat>
          </p>
        </li>
      ))}
    </ol>
  )
}
