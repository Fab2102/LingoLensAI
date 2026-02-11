"use client"

import { motion, AnimatePresence } from "framer-motion"
import { X, Sparkles, ChevronDown } from "lucide-react"
import type { Hotspot } from "./scan-overlay"
import type { UIMessage } from "ai"

interface InfoDrawerProps {
  isOpen: boolean
  onClose: () => void
  activeHotspot: Hotspot | null
  messages: UIMessage[]
  isStreaming: boolean
}

function getMessageText(msg: UIMessage): string {
  if (!msg.parts || !Array.isArray(msg.parts)) return ""
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

export function InfoDrawer({
  isOpen,
  onClose,
  activeHotspot,
  messages,
  isStreaming,
}: InfoDrawerProps) {
  const lastAssistant = messages.filter((m) => m.role === "assistant").pop()
  const responseText = lastAssistant ? getMessageText(lastAssistant) : ""
  const contentText = activeHotspot?.description || responseText

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/40 backdrop-blur-sm z-40"
          />

          {/* Drawer panel */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 max-h-[70vh] flex flex-col rounded-t-3xl border-t border-border/50 bg-card/80 backdrop-blur-2xl shadow-[0_-20px_60px_-10px_hsl(var(--primary)/0.15)]"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-border/30">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/15 border border-primary/20">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {activeHotspot?.label ?? "AI Analysis"}
                  </h3>
                  <p className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase">
                    {isStreaming ? "Streaming response..." : "LingoLens AI"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary/60 border border-border/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-thin">
              {contentText ? (
                <div className="space-y-3">
                  <div className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
                    {contentText}
                    {isStreaming && !activeHotspot && (
                      <motion.span
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                        }}
                        className="inline-block w-[6px] h-4 bg-primary ml-0.5 -mb-0.5 rounded-sm"
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent"
                  />
                  <p className="text-xs font-mono text-muted-foreground tracking-wider">
                    Generating analysis...
                  </p>
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-center gap-1 px-6 py-3 border-t border-border/20">
              <ChevronDown className="w-3 h-3 text-muted-foreground/40" />
              <p className="text-[10px] text-muted-foreground/40 font-mono tracking-wider">
                Swipe down to dismiss
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
