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
}

export type GamesResponse = {
  page: number
  limit: number
  totalCount: number
  totalPages: number
  games: CatalogueGame[]
}