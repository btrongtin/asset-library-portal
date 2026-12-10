import type { AssetStatus } from '@/domain/asset'

export const ASSET_STATUSES: readonly AssetStatus[] = ['draft', 'review', 'approved', 'archived']

export const STATUS_LABEL: Record<AssetStatus, string> = {
  draft: 'Draft',
  review: 'In review',
  approved: 'Approved',
  archived: 'Archived',
}

/**
 * The API filters by exact project name but has no endpoint that lists projects, so the
 * names are copied from the mock backend's fixed data (`PROJECTS` in app/data.py).
 */
export const PROJECTS: readonly string[] = [
  'Atelier North',
  'Copper Hill',
  'Fjord House',
  'Granite Court',
  'Harbour View',
  'Linden Park',
  'Maple Residences',
  'Nordic Loft',
  'Riverside Studios',
  'Sunrise Tower',
]

/** What the catalog shows. An empty string means "no filter", as in the API. */
export interface CatalogFilters {
  q: string
  project: string
  status: AssetStatus | ''
}

function isAssetStatus(value: string): value is AssetStatus {
  return (ASSET_STATUSES as readonly string[]).includes(value)
}

/** Reads the filters from the URL. Values the API does not know are dropped, not sent. */
export function readFilters(params: URLSearchParams): CatalogFilters {
  const project = params.get('project') ?? ''
  const status = params.get('status') ?? ''
  return {
    q: params.get('q') ?? '',
    project: PROJECTS.includes(project) ? project : '',
    status: isAssetStatus(status) ? status : '',
  }
}

/** The URL for these filters, without empty keys. */
export function writeFilters({ q, project, status }: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (project) params.set('project', project)
  if (status) params.set('status', status)
  return params
}

export function hasFilters({ q, project, status }: CatalogFilters): boolean {
  return Boolean(q || project || status)
}

const numberFormat = new Intl.NumberFormat('en')

/**
 * The count line above the grid: how many products are loaded out of how many match,
 * e.g. "Showing 60 of 4,557 products" or "Showing 12 of 12 results for “poster”".
 * Project and status are left out: the controls beside it already show them.
 */
export function describeResults(loaded: number, total: number, filters: CatalogFilters): string {
  const noun = filters.q ? (total === 1 ? 'result' : 'results') : total === 1 ? 'product' : 'products'
  const search = filters.q ? ` for “${filters.q}”` : ''
  return `Showing ${numberFormat.format(loaded)} of ${numberFormat.format(total)} ${noun}${search}`
}
