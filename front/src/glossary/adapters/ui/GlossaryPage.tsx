import { BookOpen } from 'lucide-react'
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Section } from '../../../distributions/adapters/ui/Section'
import { PageTitle } from '../../../layout/PageTitle'
import { glossary } from './terms'
import { TermsTable } from './TermsTable'

export function GlossaryPage() {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const groups = glossary
    .map((group) => ({ ...group, terms: group.terms.filter(({ term, meaning }) => `${term} ${meaning}`.toLowerCase().includes(query)) }))
    .filter((group) => group.terms.length > 0)
  const found = groups.reduce((sum, group) => sum + group.terms.length, 0)

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <PageTitle path="/glossary">Glossary</PageTitle>
        <p className="text-muted-foreground">Main concepts and notation of probability and statistics.</p>
      </div>
      <div className="flex max-w-sm flex-col gap-2">
        <Label htmlFor="glossary-search">Search a term</Label>
        <Input id="glossary-search" type="search" className="h-11" value={search} onChange={(event) => setSearch(event.target.value)} />
        <p role="status" className="text-sm text-muted-foreground">
          {found === 0 ? 'No terms match. Try a shorter word.' : `${found} ${found === 1 ? 'term' : 'terms'}`}
        </p>
      </div>
      {groups.map(({ title, terms }) => (
        <Section key={title} title={title} icon={BookOpen} className="">
          <TermsTable title={title} terms={terms} />
        </Section>
      ))}
    </section>
  )
}
