import { messages } from './messages'

export const format = (value: number | null) => (value === null ? messages.noValue : value.toFixed(2))
