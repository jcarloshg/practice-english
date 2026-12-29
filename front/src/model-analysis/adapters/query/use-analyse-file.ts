import { useMutation } from '@tanstack/react-query'
import { useUseCases } from '../../../use-cases-context'

export function useAnalyseFile() {
  const { modelAnalysis } = useUseCases()
  return useMutation({ mutationFn: (file: File) => modelAnalysis.analyse.execute(file) })
}
