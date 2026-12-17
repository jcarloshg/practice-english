import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { TopWord } from '../../domain/home'

export type Load<T> = { status: 'loading' } | { status: 'ready'; items: T[] } | { status: 'error'; message: string }

/** The ranked list of hard words, with its loading, empty and error states. */
export function TopWordsCard({
  words,
  selected,
  onSelect,
  onRetry,
}: {
  words: Load<TopWord>
  selected?: string
  onSelect: (word: string) => void
  onRetry: () => void
}) {
  return (
    <div className="flex min-w-[240px] flex-[1_1_280px] flex-col">
      <Card id="top-words" title="Your hardest words">
        {words.status === 'loading' && (
          <div role="status" aria-label="Loading your hardest words" className="flex flex-col gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        )}
        {words.status === 'error' && (
          <>
            <Message text={words.message} />
            <Button type="button" variant="outline" onClick={onRetry} className="self-start">
              Try again
            </Button>
          </>
        )}
        {words.status === 'ready' && words.items.length === 0 && (
          <>
            <p className="text-muted-foreground">No hard words yet. Click the words you could not understand while you listen.</p>
            <Button asChild className="self-start">
              <Link to="/listening">Go to Listening</Link>
            </Button>
          </>
        )}
        {words.status === 'ready' && words.items.length > 0 && (
          <ol className="flex flex-col gap-2">
            {words.items.map(({ word, clicks }, index) => {
              const current = word === selected
              return (
                <li key={word}>
                  <Button
                    type="button"
                    variant="outline"
                    aria-pressed={current}
                    onClick={() => onSelect(word)}
                    className={`min-h-12 w-full justify-start gap-3 px-4 text-left font-normal whitespace-normal ${
                      current ? 'border-primary bg-muted text-foreground hover:bg-muted' : 'bg-card text-foreground'
                    }`}
                  >
                    <span className="w-6 text-sm text-muted-foreground">{index + 1}.</span>
                    <span className="flex-1 text-lg font-semibold break-words">{word}</span>
                    <span className="text-right text-sm font-semibold tabular-nums">
                      {clicks} {clicks === 1 ? 'click' : 'clicks'}
                    </span>
                    {current && <Check size={20} aria-hidden="true" />}
                  </Button>
                </li>
              )
            })}
          </ol>
        )}
      </Card>
    </div>
  )
}
