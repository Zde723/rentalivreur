"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Banknote, Check } from "lucide-react"
import { GlassCard } from "./glass-card"

const STORAGE_KEY = 'rl_charges_settings'

interface ChargesSettings {
  assuranceMensuelle: string
  telephoneMensuel: string
}

interface RevenueCardProps {
  revenus: string
  assuranceMensuelle: string
  telephoneMensuel: string
  onRevenusChange: (value: string) => void
  onAssuranceMensuelleChange: (value: string) => void
  onTelephoneMensuelChange: (value: string) => void
  onSettingsLoaded?: (settings: ChargesSettings) => void
}

function SavedIndicator({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="flex items-center gap-1 text-xs font-semibold text-[oklch(0.55_0.2_145)]"
        >
          <Check className="w-3.5 h-3.5" />
          <span>memorise</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function formatDaily(monthly: string): string {
  const value = parseFloat(monthly)
  if (isNaN(value) || value <= 0) return ''
  return (value / 30).toFixed(2)
}

export function RevenueCard({
  revenus,
  assuranceMensuelle,
  telephoneMensuel,
  onRevenusChange,
  onAssuranceMensuelleChange,
  onTelephoneMensuelChange,
  onSettingsLoaded
}: RevenueCardProps) {
  const [showAssuranceSaved, setShowAssuranceSaved] = useState(false)
  const [showTelephoneSaved, setShowTelephoneSaved] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)

  const assuranceJour = useMemo(() => formatDaily(assuranceMensuelle), [assuranceMensuelle])
  const telephoneJour = useMemo(() => formatDaily(telephoneMensuel), [telephoneMensuel])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const settings: ChargesSettings = JSON.parse(saved)
        if (onSettingsLoaded) {
          onSettingsLoaded(settings)
        }
      }
    } catch {
      // Ignore errors
    }
    setIsInitialized(true)
  }, [onSettingsLoaded])

  const saveSettings = useCallback((newSettings: Partial<ChargesSettings>) => {
    if (!isInitialized) return
    
    try {
      const current = localStorage.getItem(STORAGE_KEY)
      const existing: ChargesSettings = current ? JSON.parse(current) : { assuranceMensuelle: '', telephoneMensuel: '' }
      const updated = { ...existing, ...newSettings }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // Ignore errors
    }
  }, [isInitialized])

  const showSavedBriefly = useCallback((setter: (v: boolean) => void) => {
    setter(true)
    setTimeout(() => setter(false), 1500)
  }, [])

  const handleAssuranceChange = useCallback((value: string) => {
    onAssuranceMensuelleChange(value)
    if (value) {
      saveSettings({ assuranceMensuelle: value })
      showSavedBriefly(setShowAssuranceSaved)
    }
  }, [onAssuranceMensuelleChange, saveSettings, showSavedBriefly])

  const handleTelephoneChange = useCallback((value: string) => {
    onTelephoneMensuelChange(value)
    if (value) {
      saveSettings({ telephoneMensuel: value })
      showSavedBriefly(setShowTelephoneSaved)
    }
  }, [onTelephoneMensuelChange, saveSettings, showSavedBriefly])

  return (
    <GlassCard delay={0.2}>
      <div className="flex items-center gap-3 mb-5">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10">
          <Banknote className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-base font-bold text-foreground">
          Revenus & Charges
        </h2>
      </div>

      <div className="space-y-4">
        {/* Revenue - prominent */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Revenus du jour
          </label>
          <div className="relative">
            <input
              type="number"
              value={revenus}
              onChange={(e) => onRevenusChange(e.target.value)}
              placeholder="70"
              step="0.01"
              className="w-full bg-primary/5 border-2 border-primary/20 rounded-xl pl-4 pr-12 py-4 text-foreground font-bold text-2xl transition-all duration-200 focus:border-primary focus:outline-none placeholder:text-muted-foreground/30 touch-target"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted-foreground">
              €
            </span>
          </div>
        </div>

        {/* Charges - smaller */}
        <div className="pt-2 border-t border-border">
          <p className="text-xs font-semibold text-muted-foreground mb-3">Charges mensuelles</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Assurance
                </label>
                <SavedIndicator show={showAssuranceSaved} />
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={assuranceMensuelle}
                  onChange={(e) => handleAssuranceChange(e.target.value)}
                  placeholder="60"
                  step="1"
                  className="w-full bg-secondary border-2 border-transparent rounded-xl pl-4 pr-14 py-3.5 text-foreground font-semibold transition-all duration-200 focus:border-primary focus:outline-none placeholder:text-muted-foreground/40 touch-target"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                  €/mois
                </span>
              </div>
              <AnimatePresence>
                {assuranceJour && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs font-medium text-muted-foreground pl-1"
                  >
                    soit {assuranceJour}€/jour
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Telephone
                </label>
                <SavedIndicator show={showTelephoneSaved} />
              </div>
              <div className="relative">
                <input
                  type="number"
                  value={telephoneMensuel}
                  onChange={(e) => handleTelephoneChange(e.target.value)}
                  placeholder="30"
                  step="1"
                  className="w-full bg-secondary border-2 border-transparent rounded-xl pl-4 pr-14 py-3.5 text-foreground font-semibold transition-all duration-200 focus:border-primary focus:outline-none placeholder:text-muted-foreground/40 touch-target"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                  €/mois
                </span>
              </div>
              <AnimatePresence>
                {telephoneJour && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs font-medium text-muted-foreground pl-1"
                  >
                    soit {telephoneJour}€/jour
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
