import { useState } from 'react'
import { useUseCases } from '../../../use-cases-context'
import { resolveModel } from '../../domain/models'
import { useModels } from './use-models'

/**
 * The model to practice with. `selected` is undefined when the list failed or is empty, so the API uses its default;
 * while the list loads it is the remembered choice.
 */
export function useSelectedModel() {
  const { writing } = useUseCases()
  const catalog = useModels()
  const [preferred, setPreferred] = useState(() => writing.getPreferredModel.execute())
  const selected = catalog.data ? resolveModel(preferred, catalog.data) : catalog.isPending ? preferred : undefined

  function select(model: string) {
    setPreferred(model)
    writing.savePreferredModel.execute(model)
  }

  return { catalog, selected, select }
}
