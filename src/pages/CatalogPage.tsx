import { usePageTitle } from '@/shared/hooks/use-page-title'

export function CatalogPage() {
  usePageTitle('Catalog')
  return <h1 className="text-2xl">Catalog</h1>
}
