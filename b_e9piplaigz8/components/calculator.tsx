"use client"

import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { KilometersCard } from "./kilometers-card"
import { VehicleCard } from "./vehicle-card"
import { RevenueCard } from "./revenue-card"
import { ResultsSection } from "./results-section"
import { HistorySection } from "./history-section"
import type { VehicleType, CalculationResult, HistoryEntry } from "@/lib/types"
import { calculateProfitability, getHistory } from "@/lib/calculator"

export function Calculator() {
  // GPS-tracked distance and duration
  const [totalKm, setTotalKm] = useState(0)
  const [dureeMinutes, setDureeMinutes] = useState(0)

  // Vehicle (auto-saved to localStorage)
  const [vehicleType, setVehicleType] = useState<VehicleType>('essence')
  const [conso, setConso] = useState('')
  const [prixCarb, setPrixCarb] = useState('')

  // Revenue & charges (monthly, auto-saved to localStorage)
  const [revenus, setRevenus] = useState('')
  const [assuranceMensuelle, setAssuranceMensuelle] = useState('')
  const [telephoneMensuel, setTelephoneMensuel] = useState('')

  // Results
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // Load history on mount
  useEffect(() => {
    setHistory(getHistory())
  }, [])

  // Handle vehicle settings loaded from localStorage
  const handleVehicleSettingsLoaded = useCallback((settings: { vehicleType: VehicleType; conso: string; prixCarb: string }) => {
    setVehicleType(settings.vehicleType)
    setConso(settings.conso)
    setPrixCarb(settings.prixCarb)
  }, [])

  // Handle charges settings loaded from localStorage
  const handleChargesSettingsLoaded = useCallback((settings: { assuranceMensuelle: string; telephoneMensuel: string }) => {
    setAssuranceMensuelle(settings.assuranceMensuelle)
    setTelephoneMensuel(settings.telephoneMensuel)
  }, [])

  // Calculate profitability
  const handleCalculate = useCallback(() => {
    const assuranceJour = (parseFloat(assuranceMensuelle) || 0) / 30
    const telephoneJour = (parseFloat(telephoneMensuel) || 0) / 30

    const calculationResult = calculateProfitability({
      dureeMinutes,
      totalKm,
      vehicleType,
      conso: parseFloat(conso) || 0,
      prixCarb: parseFloat(prixCarb) || 0,
      revenus: parseFloat(revenus) || 0,
      assurance: assuranceJour,
      telephone: telephoneJour,
    })

    setResult(calculationResult)
  }, [dureeMinutes, totalKm, vehicleType, conso, prixCarb, revenus, assuranceMensuelle, telephoneMensuel])

  const handleReset = () => {
    setResult(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSave = () => {
    setHistory(getHistory())
  }

  const updateHistory = () => {
    setHistory(getHistory())
  }

  return (
    <div className="space-y-4">
      {!result && (
        <>
          <KilometersCard
            totalKm={totalKm}
            onKmChange={setTotalKm}
            onDurationChange={setDureeMinutes}
          />

          <VehicleCard
            vehicleType={vehicleType}
            conso={conso}
            prixCarb={prixCarb}
            onVehicleTypeChange={setVehicleType}
            onConsoChange={setConso}
            onPrixCarbChange={setPrixCarb}
            onSettingsLoaded={handleVehicleSettingsLoaded}
          />

          <RevenueCard
            revenus={revenus}
            assuranceMensuelle={assuranceMensuelle}
            telephoneMensuel={telephoneMensuel}
            onRevenusChange={setRevenus}
            onAssuranceMensuelleChange={setAssuranceMensuelle}
            onTelephoneMensuelChange={setTelephoneMensuel}
            onSettingsLoaded={handleChargesSettingsLoaded}
          />
        </>
      )}

      {/* Sticky Calculate Button — like Airbnb Reserve */}
      {!result && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/95 backdrop-blur-sm border-t border-border">
          <div className="max-w-lg mx-auto">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleCalculate}
              className="w-full h-14 rounded-xl bg-primary text-primary-foreground font-bold text-base uppercase tracking-wide transition-all duration-200 flex items-center justify-center gap-2"
            >
              Calculer
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      )}

      {result && (
        <ResultsSection
          result={result}
          onReset={handleReset}
          onSave={handleSave}
        />
      )}

      <HistorySection history={history} onUpdate={updateHistory} />
    </div>
  )
}
