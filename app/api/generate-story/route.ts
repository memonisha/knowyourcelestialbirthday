import { streamText } from "ai"
import { xai } from "@ai-sdk/xai"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { birthDate, nasaData } = await request.json()

    if (!birthDate || !nasaData) {
      return new Response("Birth date and NASA data are required", { status: 400 })
    }

    const { title, explanation, date, url } = nasaData

    const prompt = `Create a personalized celestial story for someone born on ${birthDate}. 

On this day, NASA captured: "${title}"
Description: ${explanation}
Date: ${date}

Generate a mystical, engaging story (150-200 words) that:
1. Describes what the cosmos was like on their birth day in an exciting way
2. Connects the NASA image/phenomenon to their personality traits
3. Explains how this celestial event shaped their cosmic destiny
4. Uses fun, engaging language that keeps readers interested
5. Makes them feel special and connected to the universe
6. Keep it concise but meaningful - no boring parts!

Make it personal, magical, and fun to read/listen to! DO NOT include any greeting like "Hey buddy" - start directly with the story content.`

    const result = streamText({
      model: xai("grok-4", {
        apiKey: process.env.XAI_API_KEY,
      }),
      prompt: prompt,
      system:
        "You are Grok, a fun cosmic storyteller who creates engaging, shorter celestial stories. Start directly with the story content - no greetings or introductions. Keep the content exciting, meaningful, and easy to follow. Avoid boring academic language - make it fun and mystical while being concise. Never use ### or markdown formatting.",
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error("Error generating celestial story:", error)
    return new Response("Failed to generate celestial story", { status: 500 })
  }
}
