import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'

export function SkillPage({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-[28px] leading-tight font-bold text-heading">{title}</h1>
      <div className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-xl leading-snug font-bold text-heading">{title} practice is not available yet</h2>
        <p className="mt-2 max-w-2xl text-text">
          This skill is coming soon. Open Listening to practice with your audios now.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/listening">Go to Listening</Link>
        </Button>
      </div>
    </section>
  )
}
