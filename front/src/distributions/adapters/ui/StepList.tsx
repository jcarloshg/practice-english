import { Beat } from './Beat'
import { Tex } from './Tex'

export interface Step {
  title: string
  /** Plain sentences shown above the formulas. */
  text?: string[]
  /** LaTeX, one line each, aligned on the `&`. */
  lines: string[]
  /** LaTeX of what the step finds, shown in a box. */
  result?: string
}

// The result sits on its own centred line, so it does not widen the aligned lines above it.
const typeset = ({ lines, result }: Pick<Step, 'lines' | 'result'>) => {
  const working = lines.length > 0 ? [`\\begin{aligned} ${lines.join(' \\\\[4pt] ')} \\end{aligned}`] : []
  return `\\begin{gathered} ${[...working, ...(result ? [`\\boxed{${result}}`] : [])].join(' \\\\[8pt] ')} \\end{gathered}`
}

/** A calculation shown as numbered steps, side by side on wide screens. */
export function StepList({ steps, className }: { steps: Step[]; className: string }) {
  return (
    <ol aria-label="Step by step" className={`grid grid-cols-1 gap-6 text-base sm:grid-cols-2 ${className}`}>
      {steps.map((step, index) => (
        <li key={step.title} className="flex min-w-0 flex-col gap-2 rounded-lg border p-4">
          <h3 className="font-bold">
            {index + 1}. {step.title}
          </h3>
          {step.text?.map((sentence) => <p key={sentence}>{sentence}</p>)}
          {/* A formula wider than its box scrolls inside it. */}
          <div className="overflow-x-auto overflow-y-hidden [&_.katex-display]:my-1">
            <Beat render={(source) => <Tex>{String(source)}</Tex>}>{typeset(step)}</Beat>
          </div>
        </li>
      ))}
    </ol>
  )
}
