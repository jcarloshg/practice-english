import { Dices, ListChecks, Settings2 } from 'lucide-react'
import { useState } from 'react'
import { short } from '../../../distributions/adapters/ui/format'
import { Section } from '../../../distributions/adapters/ui/Section'
import { StepList, type Step } from '../../../distributions/adapters/ui/StepList'
import { PageTitle } from '../../../layout/PageTitle'
import { complement, conditional, FACES, independent, intersection, mutuallyExclusive, probability, union } from '../../domain/probability'
import { EventPicker } from './EventPicker'

const total = FACES.length
const set = (faces: number[]) => (faces.length === 0 ? '\\varnothing' : `\\{${faces.join(', ')}\\}`)
const fraction = (faces: number[]) => `\\frac{${faces.length}}{${total}}`
const value = (faces: number[]) => short(probability(faces))

function steps(a: number[], b: number[]): Step[] {
  const notA = complement(a)
  const either = union(a, b)
  const both = intersection(a, b)
  const given = conditional(a, b)
  const exclusive = mutuallyExclusive(a, b)
  const free = independent(a, b)
  const product = short(probability(a) * probability(b))

  return [
    {
      title: 'Probability',
      lines: [
        `&\\text{Favorable faces over all faces}`,
        `P(A) &= \\frac{${a.length}}{${total}} = ${value(a)}`,
        `P(B) &= \\frac{${b.length}}{${total}} = ${value(b)}`,
      ],
    },
    {
      title: 'Complement',
      lines: [`&\\text{A does not happen}`, `A^{c} &= ${set(notA)}`, `P(A^{c}) &= 1 - P(A)`, `&= 1 - ${fraction(a)} = ${fraction(notA)}`],
      result: `P(A^{c}) = ${value(notA)}`,
    },
    {
      title: 'Union',
      lines: [
        `&\\text{A, or B, or both}`,
        `A \\cup B &= ${set(either)}`,
        `P(A \\cup B) &= P(A) + P(B) - P(A \\cap B)`,
        `&= ${fraction(a)} + ${fraction(b)} - ${fraction(both)} = ${fraction(either)}`,
      ],
      result: `P(A \\cup B) = ${value(either)}`,
    },
    {
      title: 'Intersection',
      lines: [`&\\text{A and B together}`, `A \\cap B &= ${set(both)}`, `P(A \\cap B) &= ${fraction(both)}`],
      result: `P(A \\cap B) = ${value(both)}`,
    },
    {
      title: 'Mutually exclusive',
      lines: [
        `&\\text{Can A and B happen together?}`,
        `A \\cap B &= ${set(both)}`,
        exclusive ? `&\\text{No face is in both}` : `&\\text{They share at least one face}`,
      ],
      result: `\\text{${exclusive ? 'Mutually exclusive' : 'Not mutually exclusive'}}`,
    },
    {
      title: 'Conditional probability',
      lines:
        given === undefined
          ? [`P(B) &= 0`, `&\\text{B cannot happen,}`, `&\\text{so we cannot divide by } P(B)`]
          : [
              `&\\text{B happened, so only B's faces remain}`,
              `P(A \\mid B) &= \\frac{P(A \\cap B)}{P(B)}`,
              `&= \\frac{${both.length}/${total}}{${b.length}/${total}} = \\frac{${both.length}}{${b.length}}`,
            ],
      result: given === undefined ? `P(A \\mid B) \\text{ is not defined}` : `P(A \\mid B) = ${short(given)}`,
    },
    {
      title: 'Independence',
      lines: [
        `&\\text{Compare the two values}`,
        `P(A \\cap B) &= ${value(both)}`,
        `P(A)\\,P(B) &= ${fraction(a)} \\cdot ${fraction(b)} = ${product}`,
        free ? `&\\text{They are equal}` : `&\\text{They are different}`,
      ],
      result: `\\text{${free ? 'Independent' : 'Not independent'}}`,
    },
  ]
}

const membership = (face: number, a: number[], b: number[]) => [a.includes(face) && 'A', b.includes(face) && 'B'].filter(Boolean).join(' and ') || 'neither'

export function ProbabilityPage() {
  // Even numbers and numbers above 4: they overlap and are independent.
  const [a, setA] = useState([2, 4, 6])
  const [b, setB] = useState([5, 6])

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <PageTitle path="/probability">Probability basics</PageTitle>
        <p className="text-muted-foreground">Roll a fair die once. Choose the faces of two events, A and B.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Section title="Set up" icon={Settings2} className="lg:col-span-6">
          <EventPicker name="Event A" faces={a} onChange={setA} />
          <EventPicker name="Event B" faces={b} onChange={setB} />
        </Section>

        <Section title="Sample space" icon={Dices} className="lg:col-span-6">
          <p className="text-muted-foreground">Every face has probability 1/{total}.</p>
          <ul aria-label="Sample space" className="grid grid-cols-3 gap-2">
            {FACES.map((face) => (
              <li key={face} className="flex flex-col items-center rounded-md border p-2">
                <span className="text-2xl font-semibold tabular-nums">{face}</span>
                <span className="text-sm text-muted-foreground">{membership(face, a, b)}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Step by step" icon={ListChecks} className="lg:col-span-12">
          <StepList steps={steps(a, b)} className="xl:grid-cols-2" />
        </Section>
      </div>
    </section>
  )
}
