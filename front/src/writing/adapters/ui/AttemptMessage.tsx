import { Check, X } from 'lucide-react'
import { pointsToPass, type Attempt } from '../../domain/writing'
import { ChatBubble } from './ChatBubble'
import { FeedbackList } from './FeedbackList'
import { messages } from './messages'
import { RightAnswer } from './RightAnswer'

/** One attempt as two messages: the learner's answer, then the tutor's result (score with ✓ or ✗, feedback, right answer). */
export function AttemptMessage({ attempt }: { attempt: Attempt }) {
  const status = attempt.passed ? messages.passedText : messages.notYetText(pointsToPass(attempt.score))
  return (
    <>
      <ChatBubble side="learner" label={messages.you}>
        <p lang="en" className="break-words">
          {attempt.answer}
        </p>
      </ChatBubble>
      <ChatBubble side="tutor" label={messages.tutor}>
        <p
          className={`flex flex-wrap items-center gap-2 self-start rounded-lg px-3 py-1 font-semibold ${
            attempt.passed ? 'bg-muted text-foreground' : 'bg-muted text-foreground'
          }`}
        >
          {attempt.passed ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
          <span className="tabular-nums">{messages.scoreText(attempt.score)}</span>
          <span>{status}</span>
        </p>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-muted-foreground">{messages.feedback}</p>
          <FeedbackList text={attempt.feedback} />
        </div>
        {attempt.rightAnswer && <RightAnswer text={attempt.rightAnswer} />}
      </ChatBubble>
    </>
  )
}
