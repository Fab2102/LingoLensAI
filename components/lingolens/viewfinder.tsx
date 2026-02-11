"use client"

import React from "react"

import { useRef } from "react"
import { Camera, Upload, ImageIcon } from "lucide-react"
import { motion } from "framer-motion"

interface ViewfinderProps {
  onImageSelect: (file: File) => void
  isScanning: boolean
}

export function Viewfinder({ onImageSelect, isScanning }: ViewfinderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      onImageSelect(file)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center gap-8 px-6 py-12">
      {/* Viewfinder frame */}
      <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl border-2 border-primary/30 overflow-hidden">
        {/* Corner brackets */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary rounded-tl-lg" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary rounded-tr-lg" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary rounded-bl-lg" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary rounded-br-lg" />

        {/* Inner content */}
        <div className="flex flex-col items-center justify-center h-full gap-4 bg-secondary/30 backdrop-blur-sm">
          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="p-4 rounded-full bg-primary/10 border border-primary/20"
          >
            <ImageIcon className="w-10 h-10 text-primary" />
          </motion.div>
          <div className="text-center">
            <p className="text-sm font-mono text-muted-foreground tracking-wider uppercase">
              Point & Scan
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Upload a photo to begin analysis
            </p>
          </div>

          {/* Grid overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
            style={{
              backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
            }}
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-4">
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Take a photo"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload an image"
        />

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => cameraInputRef.current?.click()}
          disabled={isScanning}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary/60 backdrop-blur-md border border-border text-secondary-foreground text-sm font-medium transition-colors hover:bg-secondary/80 disabled:opacity-40"
        >
          <Camera className="w-4 h-4" />
          <span>Camera</span>
        </motion.button>

        {/* Scan / Upload button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => fileInputRef.current?.click()}
          disabled={isScanning}
          className="relative flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary text-primary-foreground font-semibold text-base shadow-lg shadow-primary/25 disabled:opacity-40 overflow-hidden"
        >
          {/* Pulsing ring behind button */}
          {!isScanning && (
            <span className="absolute inset-0 rounded-2xl animate-pulse-ring bg-primary/30 pointer-events-none" />
          )}
          <Upload className="w-5 h-5" />
          <span>Scan</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => fileInputRef.current?.click()}
          disabled={isScanning}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary/60 backdrop-blur-md border border-border text-secondary-foreground text-sm font-medium transition-colors hover:bg-secondary/80 disabled:opacity-40"
        >
          <Upload className="w-4 h-4" />
          <span>Gallery</span>
        </motion.button>
      </div>
    </div>
  )
}
