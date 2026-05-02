"use client"

import { useState, useRef, useEffect } from "react"
import { motion, useSpring, useTransform } from "framer-motion"
import { TrendingUp, TrendingDown, AlertTriangle, Save, RotateCcw, Check, ChevronDown } from "lucide-react"
import { GlassCard } from "./glass-card"
import type { CalculationResult, VerdictType } from "@/lib/types"
import { formatCurrency, formatNumber, getVerdict, addToHistory } from "@/lib/calculator"

interface ResultsSectionProps {
  result: CalculationResult
  onReset: () => void
  onSave: () => void
}

const verdictConfig: Record<VerdictType, {
  icon: React.ReactNode
  label: string
  subtitle: string
  bgClass: string
  textClass: string
  glowClass: string
}> = {
  rentable: {
    icon: <TrendingUp className="w-8 h-8" strokeWidth={2.5} />,
    label: 'Rentable',
    subtitle: 'Au-dessus du SMIC horaire',
    bgClass: 'bg-[oklch(0.55_0.2_145)]',
    textClass: 'text-[oklch(0.55_0.2_145)]',
    glowClass: 'glow-success',
  },
  limite: {
    icon: <AlertTriangle className="w-8 h-8" strokeWidth={2.5} />,
    label: 'Limite',
    subtitle: 'Proche du SMIC - optimise',
    bgClass: 'bg-[oklch(0.7_0.18_85)]',
    textClass: 'text-[oklch(0.65_0.18_85)]',
    glowClass: 'glow-warning',
  },
  deficit: {
    icon: <TrendingDown className="w-8 h-8" strokeWidth={2.5} />,
    label: 'Deficitaire',
    subtitle: 'Sous le SMIC - action requise',
    bgClass: 'bg-[oklch(0.55_0.22_25)]',
    textClass: 'text-[oklch(0.55_0.22_25)]',
    glowClass: 'glow-danger',
  },
}

// Animated number component with rolling effect
function AnimatedNumber({ value, decimals = 2, prefix = "", suffix = "" }: { 
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
}) {
  const spring = useSpring(0, { stiffness: 100, damping: 20 })
  const display = useTransform(spring, (v) => `${prefix}${v.toFixed(decimals)}${suffix}`)
  const [displayValue, setDisplayValue] = useState(`${prefix}${(0).toFixed(decimals)}${suffix}`)

  useEffect(() => {
    spring.set(value)
    const unsubscribe = display.on("change", (v) => setDisplayValue(v))
    return () => unsubscribe()
  }, [value, spring, display])

  return <span>{displayValue}</span>
}

function StatCard({ label, value, unit, colorClass }: {
  label: string
  value: number
  unit: string
  colorClass?: string
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl bg-card border border-border card-shadow text-center"
    >
      <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
        {label}
      </span>
      <span className={`block text-2xl font-extrabold tabular-nums ${colorClass || 'text-foreground'}`}>
        <AnimatedNumber value={value} decimals={unit === 'km' ? 0 : 2} />
      </span>
      <span className="block text-xs font-semibold text-muted-foreground mt-0.5">
        {unit}
      </span>
    </motion.div>
  )
}

export function ResultsSection({ result, onReset, onSave }: ResultsSectionProps) {
  const [saveName, setSaveName] = useState('')
  const [isSaved, setIsSaved] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const verdict = getVerdict(result.taux)
  const config = verdictConfig[verdict]

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const handleSave = () => {
    addToHistory(result, saveName)
    setIsSaved(true)
    setSaveName('')
    onSave()
    setTimeout(() => setIsSaved(false), 2000)
  }

  const tauxColor = result.taux >= 10 
    ? 'text-[oklch(0.55_0.2_145)]' 
    : result.taux >= 7 
      ? 'text-[oklch(0.65_0.18_85)]' 
      : 'text-[oklch(0.55_0.22_25)]'

  const netColor = result.net >= 0 
    ? 'text-[oklch(0.55_0.2_145)]' 
    : 'text-[oklch(0.55_0.22_25)]'

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      {/* HERO: Daily Profit */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className={`relative overflow-hidden rounded-3xl p-8 text-center ${config.bgClass} ${config.glowClass}`}
      >
        {/* Subtle shine effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        />
        
        <div className="relative z-10">
          {/* Icon */}
          <motion.div 
            className="flex justify-center mb-3 text-white"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
          >
            {config.icon}
          </motion.div>

          {/* Verdict label */}
          <motion.p 
            className="text-sm font-bold uppercase tracking-widest text-white/80 mb-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            {config.label}
          </motion.p>

          {/* HERO NUMBER */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 150 }}
            className="mb-2"
          >
            <span className="text-7xl sm:text-8xl font-black text-white tracking-tight tabular-nums">
              <AnimatedNumber value={result.net} prefix={result.net >= 0 ? "+" : ""} suffix="€" />
            </span>
          </motion.div>

          {/* Subtitle */}
          <motion.p 
            className="text-sm font-semibold text-white/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Profit net du jour
          </motion.p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard 
          label="Taux horaire" 
          value={result.taux} 
          unit="€/h"
          colorClass={tauxColor}
        />
        <StatCard 
          label="Duree" 
          value={result.duree} 
          unit="heures"
        />
      </div>

      {/* Expandable Details */}
      <GlassCard delay={0.1} className="overflow-hidden">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between py-1 touch-target"
        >
          <span className="text-sm font-bold text-foreground">Details du calcul</span>
          <motion.div
            animate={{ rotate: showDetails ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          </motion.div>
        </button>

        <motion.div
          initial={false}
          animate={{ height: showDetails ? "auto" : 0, opacity: showDetails ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="pt-4 space-y-3 border-t border-border mt-4">
            <DetailRow 
              label="Revenus bruts" 
              value={`+${formatCurrency(result.revenus)}€`} 
              isPositive 
            />
            <DetailRow 
              label="Carburant" 
              value={`-${formatCurrency(result.carburant)}€`} 
            />
            <DetailRow 
              label="Assurance" 
              value={`-${formatCurrency(result.assurance)}€`} 
            />
            <DetailRow 
              label="Telephone" 
              value={`-${formatCurrency(result.telephone)}€`} 
            />
            <div className="pt-3 mt-3 border-t border-border">
              <DetailRow 
                label="Total charges" 
                value={`-${formatCurrency(result.charges)}€`} 
                isBold
              />
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-bold text-foreground">Distance</span>
              <span className="font-bold text-foreground">{formatNumber(result.km)} km</span>
            </div>
          </div>
        </motion.div>
      </GlassCard>

      {/* Save Block */}
      <GlassCard delay={0.15}>
        <div className="flex gap-3">
          <input
            type="text"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Nom (ex: mardi uber)"
            maxLength={30}
            className="flex-1 bg-secondary border-2 border-transparent rounded-xl px-4 py-3 text-foreground font-semibold transition-all duration-200 focus:border-primary focus:outline-none placeholder:text-muted-foreground/40 touch-target"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSave}
            disabled={isSaved}
            className={`px-5 rounded-xl font-bold text-sm transition-all duration-200 flex items-center gap-2 touch-target ${
              isSaved 
                ? 'bg-[oklch(0.55_0.2_145)] text-white' 
                : 'bg-primary text-primary-foreground'
            }`}
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4" />
                OK
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Sauver
              </>
            )}
          </motion.button>
        </div>
      </GlassCard>

      {/* Reset Button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        whileTap={{ scale: 0.98 }}
        onClick={onReset}
        className="w-full py-4 rounded-xl border-2 border-border text-muted-foreground font-bold text-sm uppercase tracking-wide transition-all duration-200 hover:border-foreground/30 hover:text-foreground flex items-center justify-center gap-2 touch-target"
      >
        <RotateCcw className="w-4 h-4" />
        Nouveau calcul
      </motion.button>
    </motion.div>
  )
}

function DetailRow({ label, value, isPositive, isBold }: {
  label: string
  value: string
  isPositive?: boolean
  isBold?: boolean
}) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className={`text-sm ${isBold ? 'font-bold text-foreground' : 'font-semibold text-muted-foreground'}`}>
        {label}
      </span>
      <span className={`font-bold tabular-nums ${
        isPositive 
          ? 'text-[oklch(0.55_0.2_145)]' 
          : 'text-[oklch(0.55_0.22_25)]'
      } ${isBold ? 'text-base' : 'text-sm'}`}>
        {value}
      </span>
    </div>
  )
}
