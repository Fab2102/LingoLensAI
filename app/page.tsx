"use client";

import { useState, useCallback, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Zap } from "lucide-react";

import { StatusBar } from "@/components/lingolens/status-bar";
import { Viewfinder } from "@/components/lingolens/viewfinder";
import { ScanOverlay, type Hotspot } from "@/components/lingolens/scan-overlay";
import { InfoDrawer } from "@/components/lingolens/info-drawer";

const transport = new DefaultChatTransport({ api: "/api/chat" });

type HotspotPayload = {
  id?: string;
  label?: string;
  description?: string;
  x?: number;
  y?: number;
};

type AnalysisPayload = {
  hotspots?: HotspotPayload[];
};

function readImageAspectRatio(file: File): Promise<number> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const width = image.naturalWidth || 3;
      const height = image.naturalHeight || 4;
      URL.revokeObjectURL(objectUrl);
      resolve(width / height);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(3 / 4);
    };

    image.src = objectUrl;
  });
}

function getMessageText(
  parts?: Array<{ type?: string; text?: string }>,
): string {
  if (!parts || !Array.isArray(parts)) return "";
  return parts
    .filter(
      (part): part is { type: "text"; text: string } =>
        part.type === "text" && typeof part.text === "string",
    )
    .map((part) => part.text)
    .join("");
}

function extractJsonBlock(raw: string): string | null {
  const fenced = raw.match(/```json\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) return fenced[1];

  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start >= 0 && end > start) return raw.slice(start, end + 1);
  return null;
}

function normalizeHotspots(hotspots: HotspotPayload[]): Hotspot[] {
  return hotspots
    .filter(
      (h) =>
        typeof h.x === "number" &&
        typeof h.y === "number" &&
        Number.isFinite(h.x) &&
        Number.isFinite(h.y),
    )
    .map((h, index) => ({
      id: h.id ?? String(index + 1),
      label: h.label?.trim() || `Hotspot ${index + 1}`,
      description: h.description?.trim() || "No description provided.",
      x: Math.max(0, Math.min(100, h.x!)),
      y: Math.max(0, Math.min(100, h.y!)),
    }));
}

export default function LingoLensPage() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageAspectRatio, setImageAspectRatio] = useState(3 / 4);
  const [activeHotspots, setActiveHotspots] = useState<Hotspot[]>([]);
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const hasParsedResponse = useRef(false);

  const { messages, sendMessage, status, setMessages } = useChat({
    transport,
    onFinish: ({ message }) => {
      if (message.role !== "assistant" || hasParsedResponse.current) return;

      const rawText = getMessageText(
        (message.parts as
          | Array<{ type?: string; text?: string }>
          | undefined) ?? [],
      );
      const jsonBlock = extractJsonBlock(rawText);
      if (!jsonBlock) return;

      try {
        const parsed = JSON.parse(jsonBlock) as AnalysisPayload;
        const nextHotspots = normalizeHotspots(parsed.hotspots ?? []);
        setActiveHotspots(nextHotspots);
        setScanComplete(nextHotspots.length > 0);
        hasParsedResponse.current = true;
      } catch {
        setActiveHotspots([]);
        setScanComplete(false);
      }
    },
  });

  const isLoading = status === "streaming" || status === "submitted";

  const handleImageSelect = useCallback(
    async (file: File) => {
      setActiveHotspots([]);
      setActiveHotspot(null);
      setDrawerOpen(false);
      setScanComplete(false);
      hasParsedResponse.current = false;
      setMessages([]);

      const url = URL.createObjectURL(file);
      setImageUrl(url);
      const aspectRatio = await readImageAspectRatio(file);
      setImageAspectRatio(aspectRatio);

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;

        sendMessage({
          text: `Analyze this image and return strict JSON only:
{
  "summary": "short summary",
  "hotspots": [
    { "id": "1", "label": "name", "description": "what it is", "x": 50, "y": 50 }
  ]
}
Use x and y as percentages (0-100).`,
          files: [
            {
              type: "file",
              filename: file.name,
              mediaType: file.type || "image/jpeg",
              url: base64,
            },
          ],
        });
      };
      reader.readAsDataURL(file);
    },
    [sendMessage, setMessages],
  );

  function handleHotspotClick(hotspot: Hotspot) {
    setActiveHotspot(hotspot);
    setDrawerOpen(true);
  }

  function handleReset() {
    setImageUrl(null);
    setImageAspectRatio(3 / 4);
    setActiveHotspots([]);
    setActiveHotspot(null);
    setDrawerOpen(false);
    setScanComplete(false);
    hasParsedResponse.current = false;
    setMessages([]);
  }

  return (
    <main className="relative flex flex-col h-dvh bg-background overflow-hidden">
      {/* Ambient background glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full pointer-events-none opacity-[0.07]"
        style={{
          background:
            "radial-gradient(circle, hsl(var(--primary)), transparent 70%)",
        }}
      />

      <StatusBar isScanning={isLoading} hotspotCount={activeHotspots.length} />

      <div className="flex-1 flex flex-col items-center justify-center overflow-y-auto relative">
        <AnimatePresence mode="wait">
          {!imageUrl ? (
            <motion.div
              key="viewfinder"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <Viewfinder
                onImageSelect={handleImageSelect}
                isScanning={isLoading}
              />
            </motion.div>
          ) : (
            <motion.div
              key="scan-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="w-full flex flex-col items-center gap-4 px-4 py-4"
            >
              <ScanOverlay
                imageUrl={imageUrl}
                aspectRatio={imageAspectRatio}
                isScanning={isLoading}
                hotspots={activeHotspots}
                onHotspotClick={handleHotspotClick}
                activeHotspotId={activeHotspot?.id ?? null}
              />

              {/* Bottom action bar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-3 w-full max-w-lg"
              >
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/60 backdrop-blur-md border border-border/50 text-sm text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>New Scan</span>
                </button>

                {scanComplete && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={() => {
                      setActiveHotspot(null);
                      setDrawerOpen(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary/15 backdrop-blur-md border border-primary/25 text-sm text-primary font-medium hover:bg-primary/25 transition-colors"
                  >
                    <Zap className="w-4 h-4" />
                    <span>View Full Analysis</span>
                  </motion.button>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Info drawer */}
      <InfoDrawer
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setActiveHotspot(null);
        }}
        activeHotspot={activeHotspot}
        messages={messages}
        isStreaming={isLoading}
      />
    </main>
  );
}
