import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'

export function SkillPage({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
        <h2 className="text-xl leading-snug font-bold text-foreground">{title} practice is not available yet</h2>
        <p className="mt-2 max-w-2xl text-foreground">
          This skill is coming soon. Open Listening to practice with your audios now.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/listening">Go to Listening</Link>
        </Button>
      </div>
    </section>
  )
}
