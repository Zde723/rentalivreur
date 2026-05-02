"use client"

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Subtle gradient at top — light mode only */}
      <div 
        className="absolute inset-x-0 top-0 h-96 dark:hidden"
        style={{
          background: 'linear-gradient(180deg, oklch(0.97 0.01 50 / 0.5) 0%, transparent 100%)',
        }}
      />
      
      {/* Very subtle dot pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at center, oklch(0.3 0.01 270) 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  )
}
