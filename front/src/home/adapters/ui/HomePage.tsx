import { useCallback, useEffect, useRef, useState } from 'react'
import { PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { HomeAudio, TopWord } from '../../domain/home'
import type { HomeUseCases } from '../../ports/inbound/use-cases'
import { SkillCard } from './SkillCard'
import { retryButton, TopWordsCard, type Load } from './TopWordsCard'
import { WordHero } from './WordHero'

export function HomePage({ useCases }: { useCases: HomeUseCases }) {
  const [words, setWords] = useState<Load<TopWord>>({ status: 'loading' })
  const [selected, setSelected] = useState<string>()
  const [audios, setAudios] = useState<Load<HomeAudio> | undefined>()
  const latest = useRef<string>(undefined)

  const fetchWords = useCallback(() => {
    void useCases.getTopWords.execute().then((result) =>
      setWords(result.ok ? { status: 'ready', items: result.value } : { status: 'error', message: result.error.message }),
    )
  }, [useCases])

  function retryWords() {
    setWords({ status: 'loading' })
    fetchWords()
  }

  useEffect(fetchWords, [fetchWords])

  const loadAudios = useCallback(
    (word: string) => {
      latest.current = word
      setAudios({ status: 'loading' })
      void useCases.listAudiosByWord.execute(word).then((result) => {
        if (latest.current !== word) return // a later selection won
        setAudios(result.ok ? { status: 'ready', items: result.value } : { status: 'error', message: result.error.message })
      })
    },
    [useCases],
  )

  const ranked = words.status === 'ready' ? words.items : []
  const hero = ranked.find((item) => item.word === selected) ?? ranked[0]
  const heroRank = hero ? ranked.indexOf(hero) + 1 : 0

  function select(word: string) {
    setSelected(word)
    loadAudios(word)
  }

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-[28px] leading-tight font-bold text-heading">Home</h1>
        <p className="max-w-2xl text-text">Pick a word you struggle with, then practice it.</p>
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
        <TopWordsCard words={words} selected={selected} onSelect={select} onRetry={retryWords} />
      </section>

      <section aria-labelledby="skills-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="skills-heading" className="text-xl leading-snug font-bold text-heading">
            {selected ? `Ways to practice "${selected}"` : 'Ways to practice'}
          </h2>
          {!selected && <p className="text-sm text-muted">Choose a word above to see audios and exercises for it.</p>}
        </div>
        <ul className="grid grid-cols-2 gap-4">
          <SkillCard kind="listening" skill="Listen" description="Hear it in your audios." word={selected} href="/listening">
            <AudiosWithWord word={selected} audios={audios} onRetry={() => selected && loadAudios(selected)} />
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
  if (!word || !audios) return <p className="text-sm text-muted">Select a word to see the audios that contain it.</p>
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
        <button type="button" onClick={onRetry} className={retryButton}>
          Try again
        </button>
      </>
    )
  if (audios.items.length === 0) return <p className="text-sm text-muted">No audio contains "{word}" in its script yet.</p>
  return (
    <ul aria-label={`Audios with "${word}"`} className="flex flex-col gap-2">
      {audios.items.map((audio) => (
        <li key={audio.id}>
          <Link
            to={`/listening?audio=${encodeURIComponent(audio.id)}`}
            className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-surface px-4 py-2 font-medium text-text hover:bg-bg active:bg-tint-info"
          >
            <PlayCircle size={24} aria-hidden="true" className="shrink-0 text-primary-text" />
            {audio.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
