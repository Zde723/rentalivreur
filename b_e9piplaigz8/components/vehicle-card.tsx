"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Car, Check, ChevronDown } from "lucide-react"
import { GlassCard } from "./glass-card"
import type { VehicleType } from "@/lib/types"

const STORAGE_KEY = 'rl_vehicle_settings'
const COLLAPSED_KEY = 'rl_vehicle_collapsed'

interface VehicleSettings {
  vehicleType: VehicleType
  conso: string
  prixCarb: string
}

interface VehicleCardProps {
  vehicleType: VehicleType
  conso: string
  prixCarb: string
  onVehicleTypeChange: (value: VehicleType) => void
  onConsoChange: (value: string) => void
  onPrixCarbChange: (value: string) => void
  onSettingsLoaded?: (settings: VehicleSettings) => void
}

const vehicleOptions: { value: VehicleType; label: string }[] = [
  { value: 'essence', label: 'Voiture Essence' },
  { value: 'diesel', label: 'Voiture Diesel' },
  { value: 'electrique', label: 'Voiture Electrique' },
  { value: 'moto', label: 'Moto / Scooter' },
  { value: 'velo', label: 'Velo / VAE' },
]

function getConsoConfig(type: VehicleType) {
  switch (type) {
    case 'electrique':
      return {
        consoLabel: 'Conso kWh/100km',
        prixLabel: 'Prix €/kWh',
        consoPlaceholder: '15',
        prixPlaceholder: '0.20'
      }
    case 'moto':
      return {
        consoLabel: 'Conso L/100km',
        prixLabel: 'Prix €/L',
        consoPlaceholder: '4',
        prixPlaceholder: '2.09'
      }
    default:
      return {
        consoLabel: 'Conso L/100km',
        prixLabel: 'Prix €/L',
        consoPlaceholder: '6',
        prixPlaceholder: '2.09'
      }
  }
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

export function VehicleCard({
  vehicleType,
  conso,
  prixCarb,
  onVehicleTypeChange,
  onConsoChange,
  onPrixCarbChange,
  onSettingsLoaded
}: VehicleCardProps) {
  const config = getConsoConfig(vehicleType)
  const showFuelBlock = vehicleType !== 'velo'
  
  const [showVehicleSaved, setShowVehicleSaved] = useState(false)
  const [showConsoSaved, setShowConsoSaved] = useState(false)
  const [showPrixSaved, setShowPrixSaved] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const settings: VehicleSettings = JSON.parse(saved)
        if (onSettingsLoaded) {
          onSettingsLoaded(settings)
        }
      }
      const collapsed = localStorage.getItem(COLLAPSED_KEY)
      if (collapsed === 'true') {
        setIsCollapsed(true)
      }
    } catch {
      // Ignore errors
    }
    setIsInitialized(true)
  }, [onSettingsLoaded])

  const toggleCollapsed = useCallback(() => {
    setIsCollapsed(prev => {
      const next = !prev
      try {
        localStorage.setItem(COLLAPSED_KEY, String(next))
      } catch {
        // Ignore
      }
      return next
    })
  }, [])

  const saveSettings = useCallback((newSettings: Partial<VehicleSettings>) => {
    if (!isInitialized) return
    
    try {
      const current = localStorage.getItem(STORAGE_KEY)
      const existing: VehicleSettings = current ? JSON.parse(current) : { vehicleType: 'essence', conso: '', prixCarb: '' }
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

  const handleVehicleTypeChange = useCallback((value: VehicleType) => {
    onVehicleTypeChange(value)
    saveSettings({ vehicleType: value })
    showSavedBriefly(setShowVehicleSaved)
  }, [onVehicleTypeChange, saveSettings, showSavedBriefly])

  const handleConsoChange = useCallback((value: string) => {
    onConsoChange(value)
    if (value) {
      saveSettings({ conso: value })
      showSavedBriefly(setShowConsoSaved)
    }
  }, [onConsoChange, saveSettings, showSavedBriefly])

  const handlePrixCarbChange = useCallback((value: string) => {
    onPrixCarbChange(value)
    if (value) {
      saveSettings({ prixCarb: value })
      showSavedBriefly(setShowPrixSaved)
    }
  }, [onPrixCarbChange, saveSettings, showSavedBriefly])

  return (
    <GlassCard delay={0.15}>
      {/* Header with collapse toggle */}
      <button
        onClick={toggleCollapsed}
        className="w-full flex items-center justify-between mb-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
            <Car className="w-4 h-4 text-primary" />
          </div>
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">
            Vehicule
          </h2>
        </div>
        <motion.div
          animate={{ rotate: isCollapsed ? 0 : 180 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Type
            </label>
            <SavedIndicator show={showVehicleSaved} />
          </div>
          <select
            value={vehicleType}
            onChange={(e) => handleVehicleTypeChange(e.target.value as VehicleType)}
            className="w-full bg-secondary border-2 border-transparent rounded-xl px-4 py-3.5 text-foreground font-semibold transition-all duration-200 focus:border-primary focus:outline-none appearance-none cursor-pointer touch-target"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23999'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2.5' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              backgroundSize: '20px'
            }}
          >
            {vehicleOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <AnimatePresence mode="wait">
          {showFuelBlock && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {config.consoLabel}
                  </label>
                  <SavedIndicator show={showConsoSaved} />
                </div>
                <input
                  type="number"
                  value={conso}
                  onChange={(e) => handleConsoChange(e.target.value)}
                  placeholder={config.consoPlaceholder}
                  step="0.1"
                  className="w-full bg-secondary border-2 border-transparent rounded-xl px-4 py-3.5 text-foreground font-semibold transition-all duration-200 focus:border-primary focus:outline-none placeholder:text-muted-foreground/40 touch-target"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {config.prixLabel}
                  </label>
                  <SavedIndicator show={showPrixSaved} />
                </div>
                <input
                  type="number"
                  value={prixCarb}
                  onChange={(e) => handlePrixCarbChange(e.target.value)}
                  placeholder={config.prixPlaceholder}
                  step="0.01"
                  className="w-full bg-secondary border-2 border-transparent rounded-xl px-4 py-3.5 text-foreground font-semibold transition-all duration-200 focus:border-primary focus:outline-none placeholder:text-muted-foreground/40 touch-target"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  )
}
