export type AssetStatus = 'draft' | 'review' | 'approved' | 'archived'

/** One catalog item, as `GET /api/assets` returns it. `url` comes from the API, never built here. */
export interface Asset {
  id: string
  name: string
  project: string
  status: AssetStatus
  created_at: string
  width: number
  height: number
  url: string
}

export interface AssetPage {
  items: Asset[]
  /** Opaque bookmark for the next page; `null` when there are no more pages. */
  next_cursor: string | null
  total: number
}

export interface Frame {
  index: number
  angle: number
  url: string
  width: number
  height: number
}

export interface ProductFrames {
  product_id: string
  frames: Frame[]
}
