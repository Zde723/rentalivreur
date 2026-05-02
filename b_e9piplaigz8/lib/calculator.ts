import type { CalculationResult, VehicleType, HistoryEntry } from './types'

export function calculateProfitability(params: {
  dureeMinutes: number
  totalKm: number
  vehicleType: VehicleType
  conso: number
  prixCarb: number
  revenus: number
  assurance: number
  telephone: number
}): CalculationResult {
  const { 
    dureeMinutes,
    totalKm,
    vehicleType, 
    conso, 
    prixCarb, 
    revenus, 
    assurance, 
    telephone 
  } = params

  // Use GPS-tracked total km
  const km = totalKm

  // Duration comes directly from the GPS timer
  const duree = dureeMinutes / 60

  // Calculate fuel cost
  const carburant = vehicleType !== 'velo' ? (km * conso / 100) * prixCarb : 0

  // Calculate totals
  const charges = carburant + assurance + telephone
  const net = revenus - charges
  const taux = duree > 0 ? net / duree : 0

  return {
    revenus,
    carburant,
    assurance,
    telephone,
    charges,
    net,
    taux,
    duree,
    km
  }
}

export function getVerdict(taux: number): 'rentable' | 'limite' | 'deficit' {
  if (taux >= 10) return 'rentable'
  if (taux >= 7) return 'limite'
  return 'deficit'
}

export function getHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem('rl_history') || '[]')
  } catch {
    return []
  }
}

export function saveHistory(history: HistoryEntry[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('rl_history', JSON.stringify(history))
}

export function addToHistory(result: CalculationResult, name: string): HistoryEntry {
  const now = new Date()
  const dateStr = now.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  const timeStr = now.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  })

  const entry: HistoryEntry = {
    id: Date.now(),
    name: name.trim() || `Journée du ${now.toLocaleDateString('fr-FR')}`,
    date: `${dateStr} · ${timeStr}`,
    ...result
  }

  const history = getHistory()
  history.unshift(entry)
  saveHistory(history)

  return entry
}

export function deleteFromHistory(id: number): void {
  const history = getHistory().filter(e => e.id !== id)
  saveHistory(history)
}

export function renameInHistory(id: number, newName: string): void {
  const history = getHistory()
  const entry = history.find(e => e.id === id)
  if (entry && newName.trim()) {
    entry.name = newName.trim()
    saveHistory(history)
  }
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

export function formatNumber(value: number, decimals: number = 1): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value)
}
