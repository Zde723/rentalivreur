"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Navigation, Play, Square, MapPin, AlertCircle, RotateCcw, Clock } from "lucide-react"
import { GlassCard } from "./glass-card"

interface KilometersCardProps {
  totalKm: number
  onKmChange: (km: number) => void
  onDurationChange: (minutes: number) => void
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}min`
  if (m > 0) return `${m}min ${String(s).padStart(2, '0')}s`
  return `${s}s`
}

export function KilometersCard({ totalKm, onKmChange, onDurationChange }: KilometersCardProps) {
  const [isTracking, setIsTracking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentSpeed, setCurrentSpeed] = useState(0)
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const watchIdRef = useRef<number | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastPositionRef = useRef<{ lat: number; lon: number } | null>(null)
  const distanceRef = useRef(totalKm)
  const elapsedRef = useRef(elapsedSeconds)

  useEffect(() => { distanceRef.current = totalKm }, [totalKm])
  useEffect(() => { elapsedRef.current = elapsedSeconds }, [elapsedSeconds])

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setElapsedSeconds(prev => {
        const next = prev + 1
        onDurationChange(next / 60)
        return next
      })
    }, 1000)
  }, [onDurationChange])

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocalisation non supportee")
      return
    }

    setError(null)
    setIsTracking(true)
    lastPositionRef.current = null
    startTimer()

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, speed, accuracy: posAccuracy } = position.coords

        setAccuracy(posAccuracy)
        if (speed !== null && speed >= 0) {
          setCurrentSpeed(speed * 3.6)
        }

        if (lastPositionRef.current) {
          const dist = calculateDistance(
            lastPositionRef.current.lat,
            lastPositionRef.current.lon,
            latitude,
            longitude
          )

          if (posAccuracy < 50 && dist > 0.005) {
            distanceRef.current += dist
            onKmChange(distanceRef.current)
          }
        }

        lastPositionRef.current = { lat: latitude, lon: longitude }
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError("Activez le GPS dans les parametres")
            break
          case err.POSITION_UNAVAILABLE:
            setError("Position non disponible")
            break
          case err.TIMEOUT:
            setError("Delai depasse")
            break
          default:
            setError("Erreur GPS")
        }
        stopTimer()
        setIsTracking(false)
      },
      {
        enableHighAccuracy: false,
        maximumAge: 10000,
        timeout: 15000,
      }
    )
  }, [onKmChange, startTimer, stopTimer])

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
    stopTimer()
    setIsTracking(false)
    setCurrentSpeed(0)
    lastPositionRef.current = null
  }, [stopTimer])

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
      stopTimer()
    }
  }, [stopTimer])

  const resetAll = () => {
    distanceRef.current = 0
    onKmChange(0)
    setElapsedSeconds(0)
    onDurationChange(0)
  }

  const getSignalLabel = () => {
    if (accuracy === null) return null
    if (accuracy < 10) return { label: "Excellent", color: "text-green-600 dark:text-green-400" }
    if (accuracy < 30) return { label: "Bon", color: "text-primary" }
    return { label: "Faible", color: "text-amber-600 dark:text-amber-400" }
  }

  const signal = getSignalLabel()

  return (
    <GlassCard delay={0.1}>
      <div className="flex items-center gap-2.5 mb-4">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
          <Navigation className="w-4 h-4 text-primary" />
        </div>
        <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">
          GPS &amp; Chrono
        </h2>
      </div>

      {/* Live counters — compact like fitness widgets */}
      <div className="mb-4 rounded-xl overflow-hidden border transition-all duration-300"
        style={{ borderColor: isTracking ? 'oklch(0.55 0.2 145 / 0.35)' : 'var(--border)', background: isTracking ? 'oklch(0.55 0.2 145 / 0.06)' : 'var(--secondary)' }}
      >
        {/* Status bar */}
        <AnimatePresence>
          {isTracking && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center justify-between px-3 pt-2 pb-0.5"
            >
              <div className="flex items-center gap-1.5">
                <motion.div
                  className="w-1.5 h-1.5 rounded-full bg-green-500"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
                <span className="text-[10px] font-bold uppercase tracking-wide text-green-600 dark:text-green-400">
                  En cours
                </span>
              </div>
              {signal && (
                <span className={`text-[10px] font-semibold ${signal.color}`}>
                  {signal.label}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Distance + Timer row */}
        <div className="flex items-center justify-center gap-4 py-3">
          <div className="flex items-baseline gap-1">
            <motion.span
              key={Math.floor(totalKm * 10)}
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="text-4xl font-extrabold tracking-tight text-foreground tabular-nums"
            >
              {totalKm.toFixed(1)}
            </motion.span>
            <span className="text-lg font-bold text-muted-foreground">km</span>
          </div>
          
          <div className="w-px h-6 bg-border" />
          
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-lg font-bold tabular-nums text-foreground">
              {formatDuration(elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Speed — only while tracking */}
        <AnimatePresence>
          {isTracking && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex justify-center pb-2"
            >
              <span className="px-2 py-0.5 rounded-full bg-card border border-border text-xs font-bold text-foreground">
                {currentSpeed.toFixed(0)} km/h
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2.5 mb-4 p-4 rounded-xl bg-destructive/8 border border-destructive/20"
          >
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
            <span className="text-sm font-semibold text-destructive">{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main CTA — compact like Uber's Request button */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={isTracking ? stopTracking : startTracking}
        className={`relative w-full h-12 rounded-xl font-semibold text-sm uppercase tracking-wide transition-all duration-200 ${
          isTracking
            ? "bg-destructive text-destructive-foreground"
            : "bg-primary text-primary-foreground"
        }`}
      >
        <span className="flex items-center justify-center gap-2">
          {isTracking ? (
            <>
              <Square className="w-4 h-4 fill-current" />
              Arreter
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Demarrer
            </>
          )}
        </span>
      </motion.button>

      {/* Reset */}
      {(totalKm > 0 || elapsedSeconds > 0) && !isTracking && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileTap={{ scale: 0.98 }}
          onClick={resetAll}
          className="w-full mt-2 h-10 rounded-lg border border-dashed border-border text-muted-foreground font-medium text-xs flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </motion.button>
      )}
    </GlassCard>
  )
}
