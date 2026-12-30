import { BernoulliExample } from './BernoulliExample'

export function DistributionsPage() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Distributions</h1>
      <BernoulliExample />
    </section>
  )
}
