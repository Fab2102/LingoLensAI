"use client"

import { motion, AnimatePresence } from "framer-motion"

interface Hotspot {
  id: string
  x: number
  y: number
  label: string
  description: string
}

interface ScanOverlayProps {
  imageUrl: string
  aspectRatio?: number
  isScanning: boolean
  hotspots: Hotspot[]
  onHotspotClick: (hotspot: Hotspot) => void
  activeHotspotId: string | null
}

export function ScanOverlay({
  imageUrl,
  aspectRatio = 3 / 4,
  isScanning,
  hotspots,
  onHotspotClick,
  activeHotspotId,
}: ScanOverlayProps) {
  return (
    <div
      className="relative w-full max-w-lg mx-auto rounded-2xl overflow-hidden border border-border/50 shadow-2xl shadow-primary/5"
      style={{ aspectRatio }}
    >
      {/* Image */}
      <img
        src={imageUrl || "/placeholder.svg"}
        alt="Scanned image for AI analysis"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Darkened overlay for contrast */}
      <div className="absolute inset-0 bg-background/20" />

      {/* Corner brackets */}
      <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-primary/60 rounded-tl-md" />
      <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-primary/60 rounded-tr-md" />
      <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-primary/60 rounded-bl-md" />
      <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-primary/60 rounded-br-md" />

      {/* Scanning laser line */}
      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ top: "0%", opacity: 0 }}
            animate={{ top: ["0%", "100%", "0%"], opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              top: { duration: 3, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 0.3 },
            }}
            className="absolute left-0 right-0 h-[2px] z-10"
            style={{
              background:
                "linear-gradient(90deg, transparent, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--primary)), transparent)",
              boxShadow:
                "0 0 20px 4px hsl(var(--primary) / 0.5), 0 0 60px 8px hsl(var(--primary) / 0.2)",
            }}
          >
            {/* Glow area below line */}
            <div
              className="absolute left-0 right-0 h-12 -top-6"
              style={{
                background:
                  "linear-gradient(180deg, transparent, hsl(var(--primary) / 0.08), transparent)",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid overlay during scan */}
      {isScanning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.06 }}
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
            backgroundSize: "30px 30px",
          }}
        />
      )}

      {/* Hotspots */}
      <AnimatePresence>
        {!isScanning &&
          hotspots.map((hotspot, index) => (
            <motion.button
              key={hotspot.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 20,
                delay: index * 0.15,
              }}
              onClick={() => onHotspotClick(hotspot)}
              className="absolute z-20 group"
              style={{
                left: `${hotspot.x}%`,
                top: `${hotspot.y}%`,
                transform: "translate(-50%, -50%)",
              }}
              aria-label={`View details about ${hotspot.label}`}
            >
              {/* Outer pulse ring */}
              <span className="absolute inset-0 w-10 h-10 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 rounded-full animate-pulse-ring bg-primary/40" />

              {/* Main dot */}
              <span
                className={`relative block w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                  activeHotspotId === hotspot.id
                    ? "bg-accent border-accent shadow-[0_0_12px_3px_hsl(var(--accent)/0.6)]"
                    : "bg-primary border-primary-foreground/30 shadow-[0_0_12px_3px_hsl(var(--primary)/0.5)]"
                }`}
              />

              {/* Label tooltip */}
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15 + 0.3 }}
                className="absolute left-1/2 -translate-x-1/2 top-6 whitespace-nowrap px-2 py-1 rounded-md text-[10px] font-mono tracking-wider uppercase bg-background/80 backdrop-blur-md border border-border/50 text-foreground shadow-lg pointer-events-none"
              >
                {hotspot.label}
              </motion.span>
            </motion.button>
          ))}
      </AnimatePresence>

      {/* Scanning status indicator */}
      {isScanning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-background/70 backdrop-blur-xl border border-primary/30"
        >
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-mono text-primary tracking-wider uppercase">
            Analyzing
          </span>
        </motion.div>
      )}
    </div>
  )
}

export type { Hotspot }
