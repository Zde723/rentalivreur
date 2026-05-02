"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { History, Pencil, Trash2, X, Check } from "lucide-react"
import type { HistoryEntry } from "@/lib/types"
import { formatCurrency, deleteFromHistory, renameInHistory } from "@/lib/calculator"

interface HistorySectionProps {
  history: HistoryEntry[]
  onUpdate: () => void
}

export function HistorySection({ history, onUpdate }: HistorySectionProps) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')

  if (history.length === 0) return null

  const handleDelete = (id: number) => {
    deleteFromHistory(id)
    onUpdate()
  }

  const startEditing = (entry: HistoryEntry) => {
    setEditingId(entry.id)
    setEditName(entry.name)
  }

  const handleRename = (id: number) => {
    if (editName.trim()) {
      renameInHistory(id, editName.trim())
      onUpdate()
    }
    setEditingId(null)
    setEditName('')
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditName('')
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="mt-8"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-muted">
          <History className="w-5 h-5 text-muted-foreground" />
        </div>
        <h2 className="text-base font-bold text-foreground">
          Historique
        </h2>
      </div>

      {/* History Items */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {history.map((entry) => {
            const tauxColor = entry.taux >= 10 
              ? 'text-[oklch(0.55_0.2_145)]' 
              : entry.taux >= 7 
                ? 'text-[oklch(0.65_0.18_85)]' 
                : 'text-[oklch(0.55_0.22_25)]'
            
            const netColor = entry.net >= 0 
              ? 'text-[oklch(0.55_0.2_145)]' 
              : 'text-[oklch(0.55_0.22_25)]'

            const netBgColor = entry.net >= 0 
              ? 'bg-[oklch(0.55_0.2_145/0.1)]' 
              : 'bg-[oklch(0.55_0.22_25/0.1)]'

            return (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100, height: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl p-4 bg-card border border-border card-shadow"
              >
                {/* Header with name and actions */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  {editingId === entry.id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 bg-secondary border-2 border-primary rounded-lg px-3 py-2 text-foreground text-sm font-semibold focus:outline-none"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRename(entry.id)
                          if (e.key === 'Escape') cancelEditing()
                        }}
                      />
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleRename(entry.id)}
                        className="p-2.5 rounded-lg bg-[oklch(0.55_0.2_145)] text-white touch-target"
                      >
                        <Check className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={cancelEditing}
                        className="p-2.5 rounded-lg bg-secondary text-muted-foreground touch-target"
                      >
                        <X className="w-4 h-4" />
                      </motion.button>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-foreground truncate">
                          {entry.name}
                        </h3>
                        <span className="text-xs font-medium text-muted-foreground">
                          {entry.date}
                        </span>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => startEditing(entry)}
                          className="p-2.5 rounded-lg bg-secondary text-muted-foreground transition-colors hover:text-foreground touch-target"
                        >
                          <Pencil className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(entry.id)}
                          className="p-2.5 rounded-lg bg-secondary text-muted-foreground transition-colors hover:bg-destructive hover:text-white touch-target"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </>
                  )}
                </div>

                {/* Stats Row */}
                <div className="flex items-center gap-3">
                  {/* Net profit - highlighted */}
                  <div className={`flex-1 py-2 px-3 rounded-xl ${netBgColor} text-center`}>
                    <span className={`text-xl font-extrabold tabular-nums ${netColor}`}>
                      {entry.net >= 0 ? '+' : ''}{formatCurrency(entry.net)}€
                    </span>
                  </div>
                  
                  {/* Secondary stats */}
                  <div className="flex gap-4 text-center">
                    <div>
                      <span className={`block text-sm font-bold tabular-nums ${tauxColor}`}>
                        {formatCurrency(entry.taux)}
                      </span>
                      <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
                        €/h
                      </span>
                    </div>
                    <div>
                      <span className="block text-sm font-bold tabular-nums text-foreground">
                        {Math.round(entry.km)}
                      </span>
                      <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
                        km
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
