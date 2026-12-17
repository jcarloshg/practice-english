import { Check, X } from 'lucide-react'
import { pointsToPass, type Attempt } from '../../domain/writing'
import { messages } from './messages'
import { RightAnswer } from './RightAnswer'

/** One attempt: the learner's answer, the score as text with a ✓ or ✗ (never color alone), then the feedback. */
export function AttemptMessage({ attempt }: { attempt: Attempt }) {
  const status = attempt.passed ? messages.passedText : messages.notYetText(pointsToPass(attempt.score))
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-muted">{messages.yourAnswer}</p>
        <p lang="en" className="break-words text-text">
          {attempt.answer}
        </p>
      </div>
      <p
        className={`flex flex-wrap items-center gap-2 self-start rounded-lg px-3 py-1 font-semibold ${
          attempt.passed ? 'bg-success-bg text-success-text' : 'bg-tint-warn text-warn-text'
        }`}
      >
        {attempt.passed ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
        <span className="tabular-nums">{messages.scoreText(attempt.score)}</span>
        <span>{status}</span>
      </p>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-muted">{messages.feedback}</p>
        <p className="whitespace-pre-line break-words text-text">{attempt.feedback}</p>
      </div>
      {attempt.rightAnswer && <RightAnswer text={attempt.rightAnswer} />}
    </li>
  )
}
