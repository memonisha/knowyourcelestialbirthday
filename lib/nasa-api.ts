export interface NASAAPODResponse {
  date: string
  explanation: string
  title: string
  url: string
  hdurl?: string
  media_type: "image" | "video"
  service_version: string
  copyright?: string
  thumbnail_url?: string
  isVideo: boolean
  imageUrl: string | null
  videoUrl: string | null
  thumbnailUrl: string | null
}

export async function fetchNASAAPOD(date: string): Promise<NASAAPODResponse> {
  const response = await fetch(`/api/nasa-apod?date=${date}`)

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || "Failed to fetch NASA APOD data")
  }

  return response.json()
}

export function formatDateForNASA(date: string): string {
  // Ensure date is in YYYY-MM-DD format
  const dateObj = new Date(date)
  return dateObj.toISOString().split("T")[0]
}

export function isValidBirthDate(date: string): boolean {
  const dateObj = new Date(date)
  const minDate = new Date("1995-06-16")
  const today = new Date()

  return dateObj >= minDate && dateObj <= today
}
