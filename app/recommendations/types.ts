/**
 * Types for the Movie Recommendations page and API responses.
 */

/** Game option for the dropdown (from GET /api/games). */
export type Game = {
  id: number
  appId?: number
  name: string
  website?: string | null
  headerImage?: string | null
}

/** Single recommendation returned by the API. */
export type Rec = {
  movieId: number
  title?: string
  overview?: string
  relDate?: string
  reason: string
}

/** Response shape from POST /api/recommendations/movies. */
export type RecommendationsResult = {
  gameName: string
  catalogSize: number
  recommendations: Rec[]
}
