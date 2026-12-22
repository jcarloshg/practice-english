import { ApiWritingGateway } from './adapters/api-writing-gateway'
import { LocalStorageModelStore } from './adapters/local-storage-model-store'
import { GetConversation } from './application/get-conversation'
import { GetLatestConversation } from './application/get-latest-conversation'
import { ListModels } from './application/list-models'
import { ListSentences } from './application/list-sentences'
import { NewSentence } from './application/new-sentence'
import { GetPreferredModel, SavePreferredModel } from './application/preferred-model'
import { StartPractice } from './application/start-practice'
import { SubmitAttempt } from './application/submit-attempt'
import type { WritingUseCases } from './ports/inbound/use-cases'

// The only place where the writing adapters are wired into use cases.
export function createWriting(): WritingUseCases {
  const gateway = new ApiWritingGateway(import.meta.env.VITE_API_URL ?? 'http://localhost:8000')
  const preference = new LocalStorageModelStore()
  return {
    listModels: new ListModels(gateway),
    getPreferredModel: new GetPreferredModel(preference),
    savePreferredModel: new SavePreferredModel(preference),
    startPractice: new StartPractice(gateway),
    newSentence: new NewSentence(gateway),
    submitAttempt: new SubmitAttempt(gateway),
    getConversation: new GetConversation(gateway),
    getLatestConversation: new GetLatestConversation(gateway),
    listSentences: new ListSentences(gateway),
  }
}
