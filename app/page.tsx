"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Calendar, Sparkles, Telescope } from "lucide-react"
import { isValidBirthDate } from "@/lib/nasa-api"

export default function HomePage() {
  const [birthDate, setBirthDate] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleDateSubmit = async () => {
    if (!birthDate) {
      setError("Please select your birth date")
      return
    }

    if (!isValidBirthDate(birthDate)) {
      setError("Birth date must be between June 16, 1995 and today")
      return
    }

    setError("")
    setIsLoading(true)

    try {
      // Navigate to results page with the birth date
      router.push(`/results?date=${birthDate}`)
    } catch (err) {
      setError("Something went wrong. Please try again.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-20 left-10 w-32 h-32 bg-primary/20 rounded-full blur-xl animate-bounce"
          style={{ animationDuration: "6s" }}
        />
        <div
          className="absolute top-40 right-20 w-24 h-24 bg-accent/20 rounded-full blur-lg animate-bounce"
          style={{ animationDuration: "8s", animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-32 left-1/4 w-20 h-20 bg-secondary/20 rounded-full blur-lg animate-bounce"
          style={{ animationDuration: "7s", animationDelay: "1s" }}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="text-center mb-8 sm:mb-12 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-center mb-4 sm:mb-6">
            <Telescope className="w-8 h-8 sm:w-12 sm:h-12 text-primary mb-2 sm:mb-0 sm:mr-4 animate-pulse" />
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-serif bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent text-center px-2">
              Know Your Celestial Birthday
            </h1>
            <Sparkles className="w-8 h-8 sm:w-12 sm:h-12 text-accent mt-2 sm:mt-0 sm:ml-4 animate-pulse" />
          </div>

          <p className="text-base sm:text-lg md:text-xl font-sans text-muted-foreground max-w-2xl mx-auto leading-relaxed px-4">
            Discover the cosmic wonder that NASA captured on the day you were born. Uncover your celestial story and see
            how the universe celebrated your arrival.
          </p>
        </div>

        {/* Date Input Card */}
        <Card className="w-full max-w-sm sm:max-w-md p-6 sm:p-8 bg-card/80 backdrop-blur-sm border-2 border-primary/20 shadow-2xl mx-4">
          <div className="space-y-4 sm:space-y-6">
            <div className="text-center">
              <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-primary mx-auto mb-2 sm:mb-3" />
              <h2 className="text-xl sm:text-2xl font-semibold font-display text-card-foreground">
                Enter Your Birth Date
              </h2>
              <p className="font-sans text-muted-foreground mt-2 text-sm sm:text-base">
                Let's explore what the cosmos looked like on your special day
              </p>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <Input
                  type="date"
                  value={birthDate}
                  onChange={(e) => {
                    setBirthDate(e.target.value)
                    setError("")
                  }}
                  className="w-full text-center text-base sm:text-lg py-2 sm:py-3 border-2 border-primary/30 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300 font-mono"
                />
              </div>

              {error && (
                <div className="text-destructive text-sm text-center bg-destructive/10 p-2 rounded-md font-sans">
                  {error}
                </div>
              )}

              <Button
                onClick={handleDateSubmit}
                disabled={!birthDate || isLoading}
                className={`w-full py-2 sm:py-3 text-base sm:text-lg font-semibold font-sans transition-all duration-300 ${
                  isLoading ? "animate-pulse" : "hover:scale-105"
                } bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    <span className="text-sm sm:text-base">Exploring the Cosmos...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    <span className="text-sm sm:text-base">Discover My Celestial Story</span>
                  </div>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Feature Preview */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-4xl w-full px-4">
          {[
            {
              icon: <Telescope className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />,
              title: "NASA Space Photo",
              description: "See the actual image NASA captured from space on your birthday",
            },
            {
              icon: <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-accent" />,
              title: "AI Personality Story",
              description: "Get a personalized cosmic story about what your birth date reveals",
            },
            {
              icon: <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-secondary" />,
              title: "Celestial Insights",
              description: "Learn fascinating facts about space on your special day",
            },
          ].map((feature, index) => (
            <Card
              key={index}
              className="p-4 sm:p-6 bg-card/60 backdrop-blur-sm border border-primary/20 hover:border-primary/40 transition-all duration-300 hover:scale-105"
            >
              <div className="text-center space-y-2 sm:space-y-3">
                <div className="flex justify-center">{feature.icon}</div>
                <h3 className="text-base sm:text-lg font-semibold font-display text-card-foreground">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm font-sans text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
