/**
 * Normalized game shape for catalogue cards.
 */
export type CatalogueGame = {
  id: number
  appId: number
  name: string
  website: string | null
  releaseDate: string | null
  price: number
  discount: number
  developers: string | null
  publishers: string | null
  windows: boolean
  mac: boolean
  linux: boolean
  tags?: string | null
  userScore?: number
  positive?: number
  negative?: number
  aboutTheGame?: string | null
}

/**
 * API response shape for paginated game results.
 */
export type GamesResponse = {
  page: number
  limit: number
  totalCount: number
  totalPages: number
  games: CatalogueGame[]
  total?: number
  filterMeta?: {
    genres?: Record<string, number>
    tags?: Record<string, number>
  }
}