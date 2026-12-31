import { Link } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { distributions } from './catalog'
import { PageTitle } from '../../../layout/PageTitle'

export function DistributionsPage() {
  return (
    <section className="flex flex-col gap-6">
      <PageTitle path="/distributions">Distributions</PageTitle>
      {/* Each card covers 3 of the 12 columns on desktop. The whole card opens the distribution. */}
      <ul className="grid grid-cols-4 gap-4 md:grid-cols-8 md:gap-6 lg:grid-cols-12">
        {distributions.map(({ path, name, description, formula }) => (
          <li key={path} className="col-span-4 lg:col-span-3">
            <Card className="relative h-full shadow-none focus-within:ring-[3px] focus-within:ring-ring/50 hover:bg-accent">
              <CardHeader>
                <CardTitle>
                  <h2 className="text-lg">
                    <Link to={path} className="outline-none after:absolute after:inset-0">
                      {name}
                    </Link>
                  </h2>
                </CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto tabular-nums">{formula}</CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
