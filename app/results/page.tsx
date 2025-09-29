"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Sparkles, Calendar, Camera, Volume2, VolumeX, Info } from "lucide-react"
import Link from "next/link"

interface NASAData {
  title: string
  explanation: string
  url: string
  hdurl?: string
  date: string
  media_type: string
}

export default function ResultsPage() {
  const searchParams = useSearchParams()
  const birthDate = searchParams.get("date")

  const [nasaData, setNasaData] = useState<NASAData | null>(null)
  const [story, setStory] = useState("")
  const [isLoadingNasa, setIsLoadingNasa] = useState(true)
  const [isLoadingStory, setIsLoadingStory] = useState(false)
  const [error, setError] = useState("")
  const [isSpeaking, setIsSpeaking] = useState(false)
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    if (birthDate) {
      fetchNASAData()
    }
  }, [birthDate])

  const fetchNASAData = async () => {
    try {
      setIsLoadingNasa(true)
      const response = await fetch(`/api/nasa-apod?date=${birthDate}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch NASA data")
      }

      setNasaData(data)
      generateStory(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load celestial data")
    } finally {
      setIsLoadingNasa(false)
    }
  }

  const generateStory = async (nasaDataForStory: NASAData) => {
    try {
      setIsLoadingStory(true)
      setStory("")
      speechSynthesis.cancel()
      setIsSpeaking(false)

      const response = await fetch("/api/generate-story", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          birthDate,
          nasaData: nasaDataForStory,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate story")
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullStory = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          fullStory += chunk
          setStory(fullStory)
        }
      }
    } catch (err) {
      setError("Failed to generate your celestial story")
    } finally {
      setIsLoadingStory(false)
    }
  }

  const toggleSpeech = () => {
    if (!story) return

    if (isSpeaking) {
      speechSynthesis.cancel()
      setIsSpeaking(false)
    } else {
      const storyWithGreeting = `Hey buddy! Here's your cosmic story... ${story}`
      const utterance = new SpeechSynthesisUtterance(storyWithGreeting)

      // Set female voice with natural, engaging settings
      const voices = speechSynthesis.getVoices()
      const femaleVoice =
        voices.find(
          (voice) =>
            voice.name.toLowerCase().includes("female") ||
            voice.name.toLowerCase().includes("woman") ||
            voice.name.toLowerCase().includes("samantha") ||
            voice.name.toLowerCase().includes("karen") ||
            voice.name.toLowerCase().includes("victoria") ||
            voice.name.toLowerCase().includes("zira"),
        ) || voices.find((voice) => voice.gender === "female")

      if (femaleVoice) {
        utterance.voice = femaleVoice
      }

      utterance.rate = 0.9 // Slightly faster for more natural flow
      utterance.pitch = 1.1 // Slightly higher pitch for warmth
      utterance.volume = 0.9 // Clear volume

      utterance.onend = () => {
        setIsSpeaking(false)
      }

      utterance.onerror = () => {
        setIsSpeaking(false)
      }

      speechRef.current = utterance
      speechSynthesis.speak(utterance)
      setIsSpeaking(true)
    }
  }

  useEffect(() => {
    return () => {
      speechSynthesis.cancel()
    }
  }, [])

  if (!birthDate) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Card className="bg-gray-900/80 backdrop-blur-md border-gray-700">
          <CardContent className="p-8 text-center">
            <p className="text-white mb-4 font-sans">No birth date provided</p>
            <Link href="/">
              <Button className="bg-gradient-to-r from-stellar-gold to-cosmic-orange hover:from-stellar-gold/80 hover:to-cosmic-orange/80 font-sans">
                Return Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(150)].map((_, i) => (
          <div
            key={`star-${i}`}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              width: Math.random() > 0.8 ? "2px" : "1px",
              height: Math.random() > 0.8 ? "2px" : "1px",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${1 + Math.random() * 3}s`,
            }}
          />
        ))}

        {[...Array(20)].map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute w-1 h-1 bg-stellar-gold/30 rounded-full animate-bounce"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          />
        ))}

        <div
          className="absolute inset-0 bg-gradient-to-br from-purple-900/10 via-transparent to-blue-900/10 animate-pulse"
          style={{ animationDuration: "8s" }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 sm:mb-8 space-y-4 sm:space-y-0">
          <Link href="/">
            <Button
              variant="ghost"
              className="text-white hover:bg-white/20 border border-white/20 font-sans text-sm sm:text-base"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div className="text-center">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-serif text-white mb-2 drop-shadow-lg">
              Your Celestial Birthday
            </h1>
            <div className="flex items-center justify-center text-stellar-gold">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              <span className="text-base sm:text-lg font-semibold font-mono">{birthDate}</span>
            </div>
          </div>
          <Button
            onClick={toggleSpeech}
            disabled={!story || isLoadingStory}
            className={`
              relative w-12 h-12 sm:w-14 sm:h-14 rounded-full
              bg-gradient-to-r from-purple-500 to-pink-500 
              hover:from-purple-400 hover:to-pink-400
              text-white font-bold shadow-2xl
              border-2 border-purple-300/50
              transform hover:scale-110 transition-all duration-300
              animate-pulse
              ${isSpeaking ? "animate-bounce" : ""}
              before:absolute before:inset-0 before:rounded-full
              before:bg-gradient-to-r before:from-purple-500/30 before:to-pink-500/30
              before:blur-lg before:animate-pulse before:-z-10
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            title={isSpeaking ? "Stop reading story" : "Read story aloud"}
            style={{
              animation: isSpeaking
                ? "bounce 1s infinite"
                : "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite, glow 3s ease-in-out infinite alternate",
            }}
          >
            {isSpeaking ? <VolumeX className="w-5 h-5 sm:w-6 sm:h-6" /> : <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />}
          </Button>
        </div>

        {error && (
          <Card className="bg-red-900/50 border-red-500/50 mb-8 backdrop-blur-sm">
            <CardContent className="p-6">
              <p className="text-white text-center font-medium font-sans">{error}</p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <Card className="bg-gray-900/80 backdrop-blur-md border-gray-700/50 overflow-hidden shadow-2xl">
            <CardContent className="p-0">
              {isLoadingNasa ? (
                <div className="aspect-square flex items-center justify-center p-4">
                  <div className="text-center text-white">
                    <div className="animate-spin w-6 h-6 sm:w-8 sm:h-8 border-2 border-stellar-gold border-t-transparent rounded-full mx-auto mb-4" />
                    <p className="font-medium font-sans text-sm sm:text-base">Loading your celestial moment...</p>
                  </div>
                </div>
              ) : nasaData ? (
                <>
                  {nasaData.media_type === "image" ? (
                    <div className="relative">
                      <img
                        src={nasaData.hdurl || nasaData.url}
                        alt={nasaData.title}
                        className="w-full aspect-square object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    </div>
                  ) : (
                    <div className="aspect-square bg-gray-800 flex items-center justify-center">
                      <p className="text-white text-center p-4 font-medium text-sm sm:text-base">
                        Video content available at NASA
                      </p>
                    </div>
                  )}
                  <div className="p-4 sm:p-6">
                    <div className="flex items-center text-stellar-gold mb-2">
                      <Camera className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                      <span className="text-xs sm:text-sm font-medium font-display">NASA Astronomy Picture</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold font-serif text-white mb-3 drop-shadow-sm">
                      {nasaData.title}
                    </h2>
                    <p className="text-gray-100 text-xs sm:text-sm leading-relaxed font-sans">{nasaData.explanation}</p>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>

          <Card className="bg-gray-900/80 backdrop-blur-md border-gray-700/50 shadow-2xl">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center text-stellar-gold mb-4">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 mr-2 animate-pulse" />
                <span className="text-xs sm:text-sm font-medium font-display">Your Cosmic Story</span>
              </div>

              {isLoadingStory ? (
                <div className="text-center text-white">
                  <div className="animate-spin w-5 h-5 sm:w-6 sm:h-6 border-2 border-stellar-gold border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="font-medium font-sans text-sm sm:text-base">Weaving your celestial narrative...</p>
                </div>
              ) : story ? (
                <div className="space-y-4">
                  <div className="prose prose-invert max-w-none">
                    <p className="text-white leading-relaxed whitespace-pre-wrap font-medium text-base sm:text-lg font-sans">
                      {story}
                    </p>
                  </div>

                  <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-gray-800/50 rounded-lg border border-gray-600/30">
                    <div className="flex items-start space-x-2">
                      <Info className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-300 text-xs leading-relaxed font-sans">
                        <strong>Disclaimer:</strong> This cosmic story is AI-generated for entertainment purposes. While
                        inspired by real astronomical events, the personality insights and cosmic connections are
                        creative interpretations and should not be considered scientifically accurate.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-400">
                  <p className="font-medium font-sans text-sm sm:text-base">
                    Your personalized story will appear here...
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-center mt-6 sm:mt-8 space-y-3 sm:space-y-0 sm:space-x-4 px-4">
          <Button
            onClick={() => nasaData && generateStory(nasaData)}
            disabled={isLoadingStory || !nasaData}
            className="w-full sm:w-auto bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-bold shadow-xl border-2 border-cyan-300 transform hover:scale-105 transition-all duration-200 font-sans px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate New Story
          </Button>
          <Link href="/" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full border-gray-600 text-white hover:bg-white/10 bg-gray-900/50 backdrop-blur-sm font-medium font-sans text-sm sm:text-base"
            >
              Try Another Date
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
