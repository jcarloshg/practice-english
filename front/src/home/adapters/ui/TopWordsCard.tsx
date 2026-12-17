import { Check } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { TopWord } from '../../domain/home'

export type Load<T> = { status: 'loading' } | { status: 'ready'; items: T[] } | { status: 'error'; message: string }

export const retryButton =
  'min-h-11 self-start rounded-xl border border-border px-6 font-semibold text-text hover:bg-bg active:bg-tint-info'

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
            <button type="button" onClick={onRetry} className={retryButton}>
              Try again
            </button>
          </>
        )}
        {words.status === 'ready' && words.items.length === 0 && (
          <>
            <p className="text-muted">No hard words yet. Click the words you could not understand while you listen.</p>
            <Link
              to="/listening"
              className="inline-flex min-h-11 items-center self-start rounded-xl bg-primary px-6 font-semibold text-onprimary hover:opacity-90 active:opacity-80"
            >
              Go to Listening
            </Link>
          </>
        )}
        {words.status === 'ready' && words.items.length > 0 && (
          <ol className="flex flex-col gap-2">
            {words.items.map(({ word, clicks }, index) => {
              const current = word === selected
              return (
                <li key={word}>
                  <button
                    type="button"
                    aria-pressed={current}
                    onClick={() => onSelect(word)}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2 text-left ${
                      current
                        ? 'border-primary bg-tint-primary text-primary-text'
                        : 'border-border bg-surface text-text hover:bg-bg active:bg-tint-info'
                    }`}
                  >
                    <span className="w-6 text-sm text-muted">{index + 1}.</span>
                    <span className="flex-1 text-lg font-semibold break-words">{word}</span>
                    <span className="text-right text-sm font-semibold tabular-nums">
                      {clicks} {clicks === 1 ? 'click' : 'clicks'}
                    </span>
                    {current && <Check size={20} aria-hidden="true" />}
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </Card>
    </div>
  )
}
