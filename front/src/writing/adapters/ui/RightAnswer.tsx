import { Lightbulb } from 'lucide-react'
import { messages } from './messages'

/** The model's suggested English translation: a labelled block, the answer in larger semibold text (FR-209). */
export function RightAnswer({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-muted p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Lightbulb size={20} aria-hidden="true" className="shrink-0" />
        {messages.rightAnswer}
      </p>
      <p lang="en" className="text-lg leading-snug font-semibold break-words text-foreground">
        {text}
      </p>
    </div>
  )
}
