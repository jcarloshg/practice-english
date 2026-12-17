import type { ReactNode } from 'react'

export type BubbleSide = 'tutor' | 'learner'

const sides: Record<BubbleSide, string> = {
  tutor: 'self-start rounded-bl-none bg-muted text-foreground',
  learner: 'self-end rounded-br-none bg-primary text-primary-foreground',
}

/** One chat message: tutor on the left, learner on the right. Who speaks is a text label, never color alone (UX-013). */
export function ChatBubble({ side, label, children }: { side: BubbleSide; label: string; children: ReactNode }) {
  return (
    <li className={`flex w-fit max-w-[85%] flex-col gap-2 rounded-lg p-4 ${sides[side]}`}>
      <p className={`text-sm font-medium ${side === 'learner' ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>{label}</p>
      {children}
    </li>
  )
}
