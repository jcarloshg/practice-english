import { useQuery } from '@tanstack/react-query'
import { useUseCases } from '../../../use-cases-context'
import { modelAnalysisKeys } from './model-analysis-keys'

export function useScores() {
  const { modelAnalysis } = useUseCases()
  return useQuery({
    queryKey: modelAnalysisKeys.scores(),
    queryFn: () => modelAnalysis.listScores.execute(),
    staleTime: 0,
    retry: false,
  })
}
