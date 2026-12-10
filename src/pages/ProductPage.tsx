import { useParams } from 'react-router'
import { usePageTitle } from '@/shared/hooks/use-page-title'

export function ProductPage() {
  const { productId = '' } = useParams()
  usePageTitle(productId)
  return <h1 className="text-2xl">{productId}</h1>
}
