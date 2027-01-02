import { Check } from 'lucide-react'
import { Toggle } from '@/components/ui/toggle'
import { FACES } from '../../domain/probability'

/** The faces of the die as toggles. The pressed ones make up the event. */
export function EventPicker({ name, faces, onChange }: { name: string; faces: number[]; onChange: (faces: number[]) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{name}</legend>
      <div className="flex flex-wrap gap-2">
        {FACES.map((face) => {
          const pressed = faces.includes(face)
          return (
            <Toggle
              key={face}
              variant="outline"
              className="h-11 min-w-14 gap-1 tabular-nums data-[state=on]:border-foreground"
              pressed={pressed}
              onPressedChange={(next) => onChange(next ? [...faces, face].sort((a, b) => a - b) : faces.filter((other) => other !== face))}
            >
              {pressed && <Check aria-hidden="true" />}
              {face}
            </Toggle>
          )
        })}
      </div>
    </fieldset>
  )
}
