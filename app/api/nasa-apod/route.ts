import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const date = searchParams.get("date")

  if (!date) {
    return NextResponse.json({ error: "Date parameter is required" }, { status: 400 })
  }

  // Validate date format (YYYY-MM-DD)
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/
  if (!dateRegex.test(date)) {
    return NextResponse.json({ error: "Date must be in YYYY-MM-DD format" }, { status: 400 })
  }

  // Check if date is after 1995-06-16 (APOD start date)
  const minDate = new Date("1995-06-16")
  const requestedDate = new Date(date)
  const today = new Date()

  if (requestedDate < minDate) {
    return NextResponse.json({ error: "Date must be after 1995-06-16 (APOD service start date)" }, { status: 400 })
  }

  if (requestedDate > today) {
    return NextResponse.json({ error: "Date cannot be in the future" }, { status: 400 })
  }

  try {
    // Use DEMO_KEY for now - in production, you'd want to use a real API key
    const apiKey = process.env.NASA_API_KEY || "DEMO_KEY"
    const nasaUrl = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${date}&hd=true`

    const response = await fetch(nasaUrl)

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json({ error: "No APOD data available for this date" }, { status: 404 })
      }
      throw new Error(`NASA API responded with status: ${response.status}`)
    }

    const data = await response.json()

    // Transform the response to include additional metadata
    const transformedData = {
      ...data,
      isVideo: data.media_type === "video",
      imageUrl: data.media_type === "image" ? data.hdurl || data.url : null,
      videoUrl: data.media_type === "video" ? data.url : null,
      thumbnailUrl: data.thumbnail_url || null,
    }

    return NextResponse.json(transformedData)
  } catch (error) {
    console.error("Error fetching NASA APOD:", error)
    return NextResponse.json({ error: "Failed to fetch NASA APOD data" }, { status: 500 })
  }
}
