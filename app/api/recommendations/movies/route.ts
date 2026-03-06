/**
 * Movie Recommendations API (subset strategy).
 * Given a gameId, builds a genre-filtered or popularity-based movie catalog,
 * asks Gemini for 8 recommendations with reasons, validates against the catalog,
 * and returns movie details (no poster in this version).
 */
import { GoogleGenAI } from '@google/genai'
import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'

const SUBSET_CAP = 300
const OVERVIEW_TRUNCATE_SUBSET = 250

/**
 * Maps the game's genre string (e.g. "Action, Adventure") to DB genre IDs.
 * Returns empty array if the string is empty or no names match.
 */
async function getMatchingGenreIds(gameGenresStr: string | null): Promise<number[]> {
  if (!gameGenresStr?.trim()) return []
  const allGenres = await prisma.genre.findMany({ select: { id: true, name: true } })
  const names = gameGenresStr.split(/[,;]/).map((s) => s.trim().toLowerCase()).filter(Boolean)
  const ids: number[] = []
  for (const name of names) {
    const g = allGenres.find((x) => x.name.toLowerCase() === name)
    if (g) ids.push(g.id)
  }
  return [...new Set(ids)]
}

/**
 * Builds the catalog sent to the model: genre-filtered or top-by-popularity movies,
 * capped at SUBSET_CAP, formatted as tab-separated lines. Returns lines and validIds
 * for later validation of model output.
 */
async function getMovieCatalogSubset(
  gameGenreIds: number[]
): Promise<{ lines: string[]; validIds: Set<number> }> {
  const validIds = new Set<number>()
  const lines: string[] = []

  let whereFilter: { id?: { in: number[] } } = {}
  if (gameGenreIds.length > 0) {
    const movieIds = await prisma.movieGenre.findMany({
      where: { genreId: { in: gameGenreIds } },
      select: { movieId: true },
      distinct: ['movieId'],
    })
    whereFilter = { id: { in: movieIds.map((x) => x.movieId) } }
  }

  const movies = await prisma.movie.findMany({
    where: whereFilter,
    orderBy: { popularity: 'desc' },
    take: SUBSET_CAP,
    include: { MovieGenre: { include: { genre: true } } },
  })
  for (const m of movies) {
    validIds.add(m.id)
    const overview = (m.overview ?? '').slice(0, OVERVIEW_TRUNCATE_SUBSET)
    const genres = m.MovieGenre.map((mg) => mg.genre.name).join(', ')
    lines.push(`${m.id}\t${m.title}\t${overview}\t${genres}`)
  }
  return { lines, validIds }
}

/**
 * POST /api/recommendations/movies
 * Body: { gameId: number }.
 * Returns { gameName, strategy: 'subset', catalogSize, recommendations } or error.
 */
export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured' },
        { status: 500 }
      )
    }
    let body: { gameId?: number; strategy?: string }
    try {
      body = (await request.json()) as { gameId?: number; strategy?: string }
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }
    const gameId = typeof body?.gameId === 'number' ? body.gameId : undefined
    if (gameId == null || gameId < 1) {
      return NextResponse.json(
        { error: 'gameId is required and must be a positive number' },
        { status: 400 }
      )
    }
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      select: { name: true, developers: true, aboutTheGame: true, genres: true, tags: true },
    })
    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }
    const gameGenreIds = await getMatchingGenreIds(game.genres)
    const catalog = await getMovieCatalogSubset(gameGenreIds)
    if (catalog.lines.length === 0) {
      return NextResponse.json(
        { error: 'No movies in catalog. Seed movies first.' },
        { status: 503 }
      )
    }
    const name = game.name ?? 'Unknown'
    const developers = game.developers ?? ''
    const description = (game.aboutTheGame ?? '').slice(0, 2000)
    const genres = game.genres ?? ''
    const tags = (game.tags ?? '').slice(0, 400)
    const header = 'id\ttitle\toverview\tgenres'
    const catalogBlob = [header, ...catalog.lines].join('\n')
    const prompt = [
      'You recommend movies from the following catalog. The user likes this video game:',
      `Name: ${name}${developers ? `\nDeveloper(s): ${developers}` : ''}`,
      `Genres: ${genres}`,
      `Tags: ${tags}`,
      `Description: ${description}`,
      "Rules: Recommend movies that match the game's themes, tone, genre. Only recommend from the catalog. Each movieId must be from the catalog. Return exactly 8 recommendations.",
      'Catalog (tab-separated):',
      catalogBlob,
      'Return valid JSON only: {"recommendations":[{"movieId":<number>,"reason":"<short reason>"}]}',
    ].join('\n')
    const ai = new GoogleGenAI({ apiKey })
    let response: Awaited<ReturnType<typeof ai.models.generateContent>>
    try {
      response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      })
    } catch (geminiErr) {
      const msg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr)
      const lower = msg.toLowerCase()
      if (
        lower.includes('429') ||
        lower.includes('quota') ||
        lower.includes('rate limit') ||
        lower.includes('resource exhausted') ||
        lower.includes('resource_exhausted')
      ) {
        return NextResponse.json(
          {
            error:
              'Gemini API rate limit or quota exceeded. Try again in a few minutes or check your quota in Google AI Studio.',
          },
          { status: 429 }
        )
      }
      if (lower.includes('api key') || lower.includes('invalid') || lower.includes('401')) {
        return NextResponse.json(
          { error: 'Invalid or missing Gemini API key. Check GEMINI_API_KEY in your environment.' },
          { status: 500 }
        )
      }
      console.error('Gemini API error:', geminiErr)
      return NextResponse.json(
        { error: `AI service error: ${msg}` },
        { status: 500 }
      )
    }
    const raw = (response.text ?? '').trim()
    const jsonStr = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
    let parsed: { recommendations?: unknown }
    try {
      parsed = JSON.parse(jsonStr) as { recommendations?: unknown }
    } catch {
      return NextResponse.json(
        { error: 'Recommendations response was not valid JSON. Try again.' },
        { status: 500 }
      )
    }
    const recs = Array.isArray(parsed.recommendations) ? parsed.recommendations : []
    const valid: { movieId: number; reason: string }[] = []
    for (const r of recs) {
      if (typeof r !== 'object' || r === null || !('movieId' in r) || !('reason' in r)) continue
      const movieId = Number((r as { movieId?: unknown }).movieId)
      const reason = String((r as { reason?: unknown }).reason ?? '')
      if (Number.isInteger(movieId) && catalog.validIds.has(movieId) && reason) {
        valid.push({ movieId, reason })
      }
    }

    const movieDetails = await prisma.movie.findMany({
      where: { id: { in: valid.map((v) => v.movieId) } },
      select: { id: true, title: true, overview: true, relDate: true },
    })
    const byId = new Map(movieDetails.map((m) => [m.id, m]))
    const recommendations = valid.map((v) => ({
      movieId: v.movieId,
      title: byId.get(v.movieId)?.title,
      overview: byId.get(v.movieId)?.overview ?? undefined,
      relDate: byId.get(v.movieId)?.relDate ?? undefined,
      reason: v.reason,
    }))
    return NextResponse.json({
      gameName: game.name ?? 'Unknown',
      strategy: 'subset',
      catalogSize: catalog.lines.length,
      recommendations,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('Recommendations API error:', err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
