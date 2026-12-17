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
        <Link
          to="/listening"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-border px-6 font-semibold text-text hover:bg-bg active:bg-tint-info"
        >
          Go to Listening
        </Link>
      </div>
    </section>
  )
}
