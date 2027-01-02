import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tex } from '../../../distributions/adapters/ui/Tex'
import type { Term } from './terms'

/** Terms with their notation, meaning and example. */
export function TermsTable({ title, terms }: { title: string; terms: Term[] }) {
  return (
      <Table className="table-fixed text-base [&_td]:break-words [&_td]:whitespace-normal [&_th]:break-words [&_th]:whitespace-normal">
        <TableCaption className="sr-only">{title}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className="w-[14%]">
              Term
            </TableHead>
            <TableHead scope="col" className="w-[30%]">
              Notation
            </TableHead>
            <TableHead scope="col" className="w-[22%]">
              Meaning
            </TableHead>
            <TableHead scope="col" className="w-[34%]">
              Example
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {terms.map(({ term, notation, meaning, example }) => (
            <TableRow key={term}>
              <TableHead scope="row" className="whitespace-normal">
                {term}
              </TableHead>
              <TableCell>
                {notation ? (
                  // A formula wider than its column scrolls inside it.
                  <div data-formula className="overflow-x-auto overflow-y-hidden [&_.katex-display]:my-1">
                    <Tex>{notation}</Tex>
                  </div>
                ) : (
                  <span className="block text-center">—</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">{meaning}</TableCell>
              <TableCell>{example}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
  )
}
