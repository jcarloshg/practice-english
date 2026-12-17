import { useId, useState } from 'react'
import { Eye, EyeOff, Lightbulb } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { messages } from './messages'

/**
 * The model's suggested English translation (FR-209), blurred until the learner chooses to see it.
 * The text stays in the DOM for assistive technology; the state is also written as words and an icon, not blur alone.
 */
export function RightAnswer({ text }: { text: string }) {
  const [shown, setShown] = useState(false)
  const noteId = useId()
  const StateIcon = shown ? Eye : EyeOff
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-muted p-4">
      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
        <Lightbulb size={20} aria-hidden="true" className="shrink-0" />
        {messages.rightAnswer}
        <span className="ml-auto flex items-center gap-1 font-normal text-muted-foreground">
          <StateIcon size={16} aria-hidden="true" />
          {shown ? messages.rightAnswerShown : messages.rightAnswerHidden}
        </span>
      </p>
      <TooltipProvider>
        <Tooltip open={shown ? false : undefined}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-expanded={shown}
              aria-describedby={shown ? undefined : noteId}
              onClick={() => setShown(true)}
              className="min-h-11 rounded-lg text-left outline-offset-2 focus-visible:outline-3 focus-visible:outline-primary"
            >
              <span
                lang="en"
                className={`block text-lg leading-snug font-semibold break-words text-foreground ${
                  shown ? '' : 'cursor-pointer blur-sm select-none'
                }`}
              >
                {text}
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent>{messages.rightAnswerHint}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      {!shown && (
        <span id={noteId} className="sr-only">
          {messages.rightAnswerHiddenNote}
        </span>
      )}
    </div>
  )
}
