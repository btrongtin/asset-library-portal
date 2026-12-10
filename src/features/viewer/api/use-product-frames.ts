import { useQuery } from '@tanstack/react-query'
import { phiroApi } from '@/shared/api/phiro-api'

export function useProductFrames(productId: string) {
  return useQuery({
    queryKey: ['frames', productId],
    queryFn: ({ signal }) => phiroApi.productFrames(productId, signal),
    // Frame URLs never change for an asset.
    staleTime: Infinity,
  })
}
