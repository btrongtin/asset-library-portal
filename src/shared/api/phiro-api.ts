import type { AssetPage, AssetStatus, ProductFrames } from '@/domain/asset'
import type { Job, JobCreated } from '@/domain/job'
import { apiFetch } from './http'

/** The page size of the catalog. The API accepts 1–200. */
export const PAGE_SIZE = 60

export interface AssetQuery {
  q?: string
  project?: string
  status?: AssetStatus | ''
  cursor?: string | null
}

/** Every request to the mock backend goes through these functions. */
export const phiroApi = {
  listAssets({ q, project, status, cursor }: AssetQuery, signal?: AbortSignal): Promise<AssetPage> {
    const params = new URLSearchParams({ limit: String(PAGE_SIZE) })
    if (q) params.set('q', q)
    if (project) params.set('project', project)
    if (status) params.set('status', status)
    if (cursor) params.set('cursor', cursor)
    return apiFetch<AssetPage>(`/api/assets?${params}`, { signal })
  },

  productFrames(productId: string, signal?: AbortSignal): Promise<ProductFrames> {
    return apiFetch<ProductFrames>(`/api/products/${encodeURIComponent(productId)}/frames`, { signal })
  },

  createJob(label: string): Promise<JobCreated> {
    return apiFetch<JobCreated>('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    })
  },

  getJob(jobId: string, signal?: AbortSignal): Promise<Job> {
    return apiFetch<Job>(`/api/jobs/${encodeURIComponent(jobId)}`, { signal })
  },

  cancelJob(jobId: string): Promise<Job> {
    return apiFetch<Job>(`/api/jobs/${encodeURIComponent(jobId)}/cancel`, { method: 'POST' })
  },

  /** Server-Sent Events stream of one job's status. */
  jobEventsUrl(jobId: string): string {
    return `/api/jobs/${encodeURIComponent(jobId)}/events`
  },
}
