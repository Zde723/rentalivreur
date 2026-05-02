"use client"

import { motion } from "framer-motion"
import { Zap } from "lucide-react"
import { AnimatedBackground } from "@/components/animated-background"
import { Calculator } from "@/components/calculator"
import { ThemeToggle } from "@/components/theme-toggle"

export default function Home() {
  return (
    <main className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative z-10 max-w-lg mx-auto px-4 sm:px-5 pb-28">
        {/* Header — tight spacing like Revolut */}
        <header className="pt-4 pb-4">
          {/* Toggle top-left, inline with title */}
          <div className="flex items-center justify-between mb-3">
            <ThemeToggle />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="flex items-center gap-2.5"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-logo">
                <Zap className="w-4 h-4 text-logo-foreground fill-current" />
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                RentaLivreur
              </h1>
            </motion.div>
            <div className="w-9" aria-hidden="true" />
          </div>
        </header>

        {/* Calculator */}
        <Calculator />

        {/* Footer */}
        <footer className="mt-10 text-center">
          <p className="text-xs text-muted-foreground/60">
            Donnees sauvegardees localement
          </p>
        </footer>
      </div>
    </main>
  )
}
