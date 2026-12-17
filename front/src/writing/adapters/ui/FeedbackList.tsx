import { feedbackPoints } from '../../domain/writing'

/** The feedback as bullet points, one per item (FR-201). Long words wrap instead of overflowing. */
export function FeedbackList({ text }: { text: string }) {
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5 text-foreground marker:text-muted-foreground">
      {feedbackPoints(text).map((point, index) => (
        <li key={index} className="break-words">
          {point}
        </li>
      ))}
    </ul>
  )
}
