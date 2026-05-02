"use client"

import { motion, type HTMLMotionProps } from "framer-motion"
import { cn } from "@/lib/utils"

interface CardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function GlassCard({ 
  children, 
  className, 
  delay = 0, 
  ...props 
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.4, 
        delay,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
      className={cn(
        "relative rounded-2xl p-5 sm:p-6",
        "bg-card",
        "border border-border",
        "card-shadow",
        "transition-shadow duration-200",
        "hover:shadow-lg",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}
