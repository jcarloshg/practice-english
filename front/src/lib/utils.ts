import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** `twMerge` that knows the Learnly color names, so `text-heading` and `text-sm` are not mistaken for each other. */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'text-color': [
        {
          text: [
            'heading', 'muted', 'primary-text', 'primary-btn-text', 'warn-text', 'success-text', 'error-text', 'text',
            'write-fg', 'read-fg', 'listening-fg', 'speak-fg',
          ],
        },
      ],
      'bg-color': [
        {
          bg: ['bg', 'surface', 'tint-primary', 'tint-info', 'tint-warn', 'success-bg', 'error-bg', 'reward', 'write-bg', 'read-bg', 'listening-bg', 'speak-bg'],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
