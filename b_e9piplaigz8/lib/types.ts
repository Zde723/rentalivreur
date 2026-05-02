export interface CalculationResult {
  revenus: number
  carburant: number
  assurance: number
  telephone: number
  charges: number
  net: number
  taux: number
  duree: number
  km: number
}

export interface HistoryEntry extends CalculationResult {
  id: number
  name: string
  date: string
}

export type VehicleType = 'essence' | 'diesel' | 'electrique' | 'moto' | 'velo'

export type VerdictType = 'rentable' | 'limite' | 'deficit'

export interface Trip {
  id: string
  value: string
}
