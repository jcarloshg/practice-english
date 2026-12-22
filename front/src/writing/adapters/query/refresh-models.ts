import type { QueryClient } from '@tanstack/react-query'
import { errorKind } from '../../../query/error-message'
import { writeKeys } from './writing-keys'

/** A rejected model means the list on screen is out of date: load it again. */
export function refreshModelsIfRejected(client: QueryClient, error: unknown) {
  if (errorKind(error) === 'model-not-enabled') return client.invalidateQueries({ queryKey: writeKeys.models() })
}
