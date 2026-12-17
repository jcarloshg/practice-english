import { expect, test } from 'vitest'
import { createWriting } from '../composition'

test('createWriting wires the six use cases', () => {
  // Arrange / Act
  const writing = createWriting()
  // Assert
  expect(Object.keys(writing).sort()).toEqual(['getConversation', 'getLatestConversation', 'listSentences', 'newSentence', 'startPractice', 'submitAttempt'])
  for (const useCase of Object.values(writing)) expect(typeof useCase.execute).toBe('function')
})
