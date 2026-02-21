/**
 * Quiz Generation API
 * Uses Gemini AI to generate game-specific multiple-choice questions from DB game metadata.
 */
import { GoogleGenAI } from '@google/genai'
import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'

type QuizQuestion = { question: string; options: string[]; correctIndex: number }

/**
 * POST /api/quiz/generate
 * Fetches a game from the DB and asks Gemini to generate a quiz. Body: { gameId: number }.
 * Returns { gameName: string, questions: QuizQuestion[] } or { error: string }.
 */
export async function POST(request: Request) {
  try {
    // Require Gemini API key for AI generation
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured' },
        { status: 500 }
      )
    }

    // Parse and validate request body
    let body: { gameId: number }
    try {
      body = (await request.json()) as { gameId: number }
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const gameId = typeof body?.gameId === 'number' ? body.gameId : undefined
    if (gameId == null || gameId < 1) {
      return NextResponse.json(
        { error: 'gameId is required and must be a positive number' },
        { status: 400 }
      )
    }

    // Fetch game metadata from DB for prompt
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      select: {
        name: true,
        developers: true,
        aboutTheGame: true,
        genres: true,
        tags: true,
      },
    })

    if (!game) {
      return NextResponse.json(
        { error: 'Game not found' },
        { status: 404 }
      )
    }

    // Build game identity and truncate fields for prompt size
    const name = game.name ?? 'Unknown'
    const developers = game.developers ?? ''
    const description = (game.aboutTheGame ?? '').slice(0, 3000)
    const genres = game.genres ?? ''
    const tags = (game.tags ?? '').slice(0, 500)

    const gameIdentity = developers
      ? `Name: ${name}\nDeveloper(s): ${developers}`
      : `Name: ${name}`

    // Prompt Gemini to generate 5 MCQ questions about this game
    const prompt = `You are a quiz generator for this specific video game. Use this identity to be sure you are referring to the correct game (many games have similar names):

${gameIdentity}

Game information (for reference and fallback):
Genres: ${genres}
Tags: ${tags}
Description: ${description}

Rules:
- You MAY use your own knowledge to create questions about this game (characters, plot, release year, mechanics, etc.), so questions are not limited to the description above.
- CRITICAL: Every question must be clearly and verifiably about THIS game only (the one identified above: "${name}"${developers ? ` by ${developers}` : ''}). Do not ask generic questions that could apply to other games. If you are not certain that a question is valid and specifically about this game, then base that question ONLY on the description, genres, and tags provided above.
- When in doubt, use the content given above. Never invent facts that could be wrong or about a different game.
- If you are certain you have the correct game try and favour quesions about the games content.

Generate exactly 5 multiple-choice questions about this game. Each question must have exactly 4 options. Return valid JSON only, no markdown or extra text. Use this exact format:
{"questions":[{"question":"...","options":["A","B","C","D"],"correctIndex":0}]}
correctIndex must be 0, 1, 2, or 3.`

    // Call Gemini and parse JSON response
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    })

    const raw = (response.text ?? '').trim()
    const jsonStr = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
    let parsed: { questions?: unknown }

    try {
      parsed = JSON.parse(jsonStr) as { questions?: unknown }
    } catch {
      return NextResponse.json(
        { error: 'Quiz response was not valid JSON. Try again.' },
        { status: 500 }
      )
    }

    // Validate and filter question shape (question, options, correctIndex)
    const questions = Array.isArray(parsed.questions) ? parsed.questions : []
    const valid: QuizQuestion[] = []

    for (const q of questions) {
      if (
        typeof q !== 'object' ||
        q === null ||
        !('question' in q) ||
        !('options' in q) ||
        !('correctIndex' in q)
      ) continue
      const question = String((q as { question?: unknown }).question ?? '')
      const options = Array.isArray((q as { options?: unknown }).options)
        ? (q as { options: unknown[] }).options.map(String)
        : []
      const correctIndex = Number((q as { correctIndex?: unknown }).correctIndex)
      if (question && options.length >= 2 && Number.isInteger(correctIndex) && correctIndex >= 0 && correctIndex < options.length) {
        valid.push({ question, options, correctIndex })
      }
    }

    if (valid.length === 0) {
      return NextResponse.json(
        { error: 'No valid questions in quiz response. Try again.' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      gameName: name,
      questions: valid,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}
