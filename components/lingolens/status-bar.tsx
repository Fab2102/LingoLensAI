"use client"

import { motion } from "framer-motion"

interface StatusBarProps {
  isScanning: boolean
  hotspotCount: number
}

export function StatusBar({ isScanning, hotspotCount }: StatusBarProps) {
  return (
    <header className="flex items-center justify-between px-5 py-3 bg-background/60 backdrop-blur-xl border-b border-border/30">
      <div className="flex items-center gap-3">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="relative w-7 h-7 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center">
            <span className="text-xs font-bold text-primary font-mono">L</span>
            {isScanning && (
              <motion.span
                animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-lg border border-primary/40"
              />
            )}
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            LingoLens
          </span>
          <span className="text-[9px] font-mono text-primary px-1.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 tracking-wider">
            AI
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Hotspot count */}
        {hotspotCount > 0 && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="text-[10px] font-mono text-accent">
              {hotspotCount}
            </span>
          </motion.div>
        )}
      </div>
    </header>
  )
}
