import { GoogleGenAI } from '@google/genai'
import { NextResponse } from 'next/server'

/**
 * POST /api/ask
 * Sends a question to Gemini 2.5 Flash and returns the AI-generated answer.
 * @param request - Request with JSON body { question: string }
 * @returns { answer: string } or { error: string }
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

    let body: { question?: unknown }
    try {
      body = (await request.json()) as { question?: unknown }
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const question = body?.question

    if (typeof question !== 'string' || !question.trim()) {
      return NextResponse.json(
        { error: 'question is required and must be a non-empty string' },
        { status: 400 }
      )
    }

    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: question.trim(),
    })

    const answer = response.text ?? ''
    return NextResponse.json({ answer })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json(
      { error: message },
      { status: 500 }
    )
  }
}
