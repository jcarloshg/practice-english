export type InvalidInputField = 'tws' | 'tra' | 'start' | 'end' | 'range' | 'rate'

export interface InvalidInput {
  kind: 'InvalidInput'
  field: InvalidInputField
  message: string
}

export const invalidInput = (field: InvalidInputField, message: string): InvalidInput => ({
  kind: 'InvalidInput',
  field,
  message,
})
