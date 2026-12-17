import { Button } from '@/components/ui/button'
import { Check, Play } from 'lucide-react'
import type { TopWord } from '../../domain/home'

/** Focal card of Home: the word being practiced (or the hardest one) and the one action that matters. */
export function WordHero({
  hero,
  rank,
  total,
  maxClicks,
  practicing,
  onPractice,
}: {
  hero: TopWord
  rank: number
  total: number
  maxClicks: number
  practicing: boolean
  onPractice: () => void
}) {
  return (
    <section
      aria-labelledby="hero-word"
      className="flex min-w-[300px] flex-[2_1_340px] flex-col gap-6 rounded-2xl bg-primary p-8 text-primary-foreground"
    >
      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold tracking-wider uppercase">
          {practicing ? 'Practicing now' : 'Your hardest word'}
        </span>
        <h2 id="hero-word" className="text-2xl leading-tight font-bold break-words">
          {hero.word}
        </h2>
      </div>
      <div className="flex flex-col gap-2">
        <div
          role="progressbar"
          aria-label={`Clicks on "${hero.word}" compared with the top word`}
          aria-valuemin={0}
          aria-valuemax={maxClicks}
          aria-valuenow={hero.clicks}
          className="h-2 rounded-full bg-primary-foreground/30"
        >
          <div className="h-2 rounded-full bg-primary text-primary-foreground" style={{ width: `${(hero.clicks / maxClicks) * 100}%` }} />
        </div>
        <span className="text-sm">
          {hero.clicks} {hero.clicks === 1 ? 'click' : 'clicks'} · number {rank} of {total}
        </span>
      </div>
      <Button
        type="button"
        disabled={practicing}
        onClick={onPractice}
        className="self-start bg-card font-bold text-foreground disabled:cursor-not-allowed disabled:opacity-70"
      >
        {practicing ? <Check size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {practicing ? 'Practicing this word' : 'Practice this word'}
      </Button>
    </section>
  )
}
