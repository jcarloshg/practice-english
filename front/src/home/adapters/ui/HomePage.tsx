import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Play, PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, Skeleton } from '../../../audio-practice/adapters/ui/Card'
import { Message } from '../../../audio-practice/adapters/ui/Message'
import type { HomeAudio, TopWord } from '../../domain/home'
import type { HomeUseCases } from '../../ports/inbound/use-cases'
import { SkillCard } from './SkillCard'

type Load<T> = { status: 'loading' } | { status: 'ready'; items: T[] } | { status: 'error'; message: string }

const retryButton = 'min-h-11 self-start rounded-xl border border-border px-6 font-semibold text-text hover:bg-bg active:bg-tint-info'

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
        <p className="max-w-2xl text-text">See the words you struggle with most and choose how to practice them.</p>
      </header>

      <section className="flex flex-wrap items-start gap-6">
        {ranked.length > 0 && hero && (
          <section
            aria-labelledby="hero-word"
            className="flex min-w-[300px] flex-[2_1_340px] flex-col gap-4 rounded-2xl bg-primary p-8 text-onprimary"
          >
            <span className="text-[13px] font-semibold tracking-wider uppercase">
              {selected ? 'Practicing now' : 'Your hardest word'}
            </span>
            <h2 id="hero-word" className="text-2xl leading-tight font-bold break-words">
              {hero.word}
            </h2>
            <div
              role="progressbar"
              aria-label={`Clicks on "${hero.word}" compared with the top word`}
              aria-valuemin={0}
              aria-valuemax={ranked[0].clicks}
              aria-valuenow={hero.clicks}
              className="h-2 rounded-full bg-onprimary/30"
            >
              <div className="h-2 rounded-full bg-accent" style={{ width: `${(hero.clicks / ranked[0].clicks) * 100}%` }} />
            </div>
            <span className="text-sm">
              {hero.clicks} {hero.clicks === 1 ? 'click' : 'clicks'} · number {heroRank} of {ranked.length}
            </span>
            <button
              type="button"
              disabled={hero.word === selected}
              onClick={() => select(hero.word)}
              className="mt-2 flex min-h-11 items-center gap-2 self-start rounded-xl bg-surface px-6 font-bold text-primary-text hover:opacity-90 active:opacity-80 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {hero.word === selected ? <Check size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {hero.word === selected ? 'Practicing this word' : 'Practice this word'}
            </button>
          </section>
        )}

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
              <button type="button" onClick={retryWords} className={retryButton}>
                Try again
              </button>
            </>
          )}
          {words.status === 'ready' && words.items.length === 0 && (
            <>
              <p className="text-muted">No hard words yet. Click the words you could not understand while you listen.</p>
              <Link to="/listening" className="inline-flex min-h-11 items-center self-start rounded-xl bg-primary px-6 font-semibold text-onprimary hover:opacity-90 active:opacity-80">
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
                    onClick={() => select(word)}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2 text-left ${
                      current ? 'border-primary bg-tint-primary text-primary-text' : 'border-border bg-surface text-text hover:bg-bg active:bg-tint-info'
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
      </section>

      <section aria-labelledby="skills-heading" className="flex flex-col gap-4">
        <h2 id="skills-heading" className="text-xl leading-snug font-bold text-heading">
          {selected ? `Ways to practice "${selected}"` : 'Ways to practice'}
        </h2>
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
