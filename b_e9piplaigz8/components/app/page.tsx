"use client"

import { motion } from "framer-motion"
import { Zap } from "lucide-react"
import { AnimatedBackground } from "@/components/animated-background"
import { Calculator } from "@/components/calculator"

export default function Home() {
  return (
    <main className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative z-10 max-w-lg mx-auto px-4 sm:px-5 pb-12">
        {/* Header */}
        <header className="pt-10 pb-8 text-center">
          <motion.div 
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="flex items-center justify-center gap-3 mb-3"
          >
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary">
              <Zap className="w-5 h-5 text-primary-foreground fill-current" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              RentaLivreur
            </h1>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="text-sm font-medium text-muted-foreground"
          >
            Calculez votre rentabilite en 30 secondes
          </motion.p>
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
