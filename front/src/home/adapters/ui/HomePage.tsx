import { useState } from 'react'
import { PlayCircle } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { UseQueryResult } from '@tanstack/react-query'
import { Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import { errorMessage } from '../../../query/error-message'
import type { HomeAudio, TopWord } from '../../domain/home'
import { useAudiosByWord } from '../query/use-audios-by-word'
import { useTopWords } from '../query/use-top-words'
import { SkillCard } from './SkillCard'
import { Button } from '@/components/ui/button'
import { TopWordsCard, type Load } from './TopWordsCard'
import { WordHero } from './WordHero'
import { PageTitle } from '../../../layout/PageTitle'

/** Maps a query to the page's Load states: pending -> loading, error -> message, data -> ready. */
function toLoad<T>(query: UseQueryResult<T[]>): Load<T> {
  if (query.isError) return { status: 'error', message: errorMessage(query.error) }
  if (query.isPending) return { status: 'loading' }
  return { status: 'ready', items: query.data }
}

export function HomePage() {
  const [selected, setSelected] = useState<string>()
  const wordsQuery = useTopWords()
  const audiosQuery = useAudiosByWord(selected)
  const words = toLoad<TopWord>(wordsQuery)
  const audios = selected ? toLoad<HomeAudio>(audiosQuery) : undefined

  const ranked = words.status === 'ready' ? words.items : []
  const hero = ranked.find((item) => item.word === selected) ?? ranked[0]
  const heroRank = hero ? ranked.indexOf(hero) + 1 : 0

  function select(word: string) {
    setSelected(word)
  }

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <PageTitle path="/home">Home</PageTitle>
        <p className="max-w-2xl text-foreground">Pick a word you struggle with, then practice it.</p>
        <p role="status" className="min-h-6 text-sm text-muted-foreground">
          {wordsQuery.isFetching && !wordsQuery.isPending ? 'Refreshing your words…' : ''}
        </p>
      </header>

      <section aria-label="Your words" className="flex flex-wrap items-start gap-6">
        {hero && (
          <WordHero
            hero={hero}
            rank={heroRank}
            total={ranked.length}
            maxClicks={ranked[0].clicks}
            practicing={hero.word === selected}
            onPractice={() => select(hero.word)}
          />
        )}
        <TopWordsCard words={words} selected={selected} onSelect={select} onRetry={() => void wordsQuery.refetch()} />
      </section>

      <section aria-labelledby="skills-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="skills-heading" className="text-xl leading-snug font-bold text-foreground">
            {selected ? `Ways to practice "${selected}"` : 'Ways to practice'}
          </h2>
          {!selected && <p className="text-sm text-muted-foreground">Choose a word above to see audios and exercises for it.</p>}
        </div>
        <ul className="grid grid-cols-2 gap-4">
          <SkillCard kind="listening" skill="Listen" description="Hear it in your audios." word={selected} href="/listening">
            <AudiosWithWord word={selected} audios={audios} onRetry={() => void audiosQuery.refetch()} />
          </SkillCard>
          <SkillCard kind="write" skill="Write" description="Write sentences with it." word={selected} />
          <SkillCard kind="read" skill="Read" description="Read short texts with it." word={selected} />
          <SkillCard kind="speak" skill="Speak" description="Say it aloud and get feedback." word={selected} />
        </ul>
      </section>
    </section>
  )
}

function AudiosWithWord({ word, audios, onRetry }: { word?: string; audios?: Load<HomeAudio>; onRetry: () => void }) {
  if (!word || !audios) return <p className="text-sm text-muted-foreground">Select a word to see the audios that contain it.</p>
  if (audios.status === 'loading')
    return (
      <div role="status" aria-label="Loading audios" className="flex flex-col gap-2">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    )
  if (audios.status === 'error')
    return (
      <>
        <Message text={audios.message} />
        <Button type="button" variant="outline" onClick={onRetry} className="self-start">
          Try again
        </Button>
      </>
    )
  if (audios.items.length === 0) return <p className="text-sm text-muted-foreground">No audio contains "{word}" in its script yet.</p>
  return (
    <ul aria-label={`Audios with "${word}"`} className="flex flex-col gap-2">
      {audios.items.map((audio) => (
        <li key={audio.id}>
          <Link
            to="/listening"
            search={{ audio: audio.id }}
            className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-card px-4 py-2 font-medium text-foreground hover:bg-background active:bg-muted"
          >
            <PlayCircle size={24} aria-hidden="true" className="shrink-0 text-foreground" />
            {audio.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
