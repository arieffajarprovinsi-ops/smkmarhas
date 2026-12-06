"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LensProps {
  children: React.ReactNode;
  zoomFactor?: number;
  lensSize?: number;
  className?: string;
}

export function Lens({
  children,
  zoomFactor = 2.4,
  lensSize = 200,
  className,
}: LensProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [pos, setPos] = useState({ x: 220, y: 150 });

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: Math.max(0, Math.min(rect.width, clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, clientY - rect.top)),
    });
  };

  const radius = lensSize / 2;
  const maskGradient = `radial-gradient(circle ${radius}px at ${pos.x}px ${pos.y}px, black 98%, transparent 100%)`;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative z-20 h-full w-full cursor-crosshair overflow-hidden rounded-2xl select-none",
        className,
      )}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onMouseMove={(e) => updatePointer(e.clientX, e.clientY)}
      onTouchStart={(e) => {
        setHovering(true);
        if (e.touches[0]) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={() => setHovering(false)}
    >
      {children}

      <AnimatePresence>
        {hovering && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.78 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
              style={{
                maskImage: maskGradient,
                WebkitMaskImage: maskGradient,
                transformOrigin: `${pos.x}px ${pos.y}px`,
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  transform: `scale(${zoomFactor})`,
                  transformOrigin: `${pos.x}px ${pos.y}px`,
                }}
              >
                {children}
              </div>
            </motion.div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-40 rounded-full border-2 border-amber-400/90 shadow-[0_0_24px_rgba(0,0,0,0.45)]"
              style={{
                width: lensSize,
                height: lensSize,
                left: pos.x - radius,
                top: pos.y - radius,
              }}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

const CNC_HARDWARE_VIEWS = [
  {
    id: "mesin-cnc",
    label: "Mesin CNC Milling",
    image: "/images/tmo/mesin-cnc.webp",
  },
  {
    id: "baut-presisi",
    label: "Baut & Ulir Presisi",
    image: "/images/tmo/baut-presisi.webp",
  },
  {
    id: "bubut-spindle",
    label: "Mesin Bubut Konvensional",
    image: "/images/fasilitas-bubut.webp",
  },
];

export function CncLensInspector({ className }: { className?: string }) {
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(2.4);
  const current = CNC_HARDWARE_VIEWS[idx];

  return (
    <div className={cn("mx-auto w-full max-w-4xl space-y-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CNC_HARDWARE_VIEWS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIdx(i)}
              className={cn(
                "cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition",
                idx === i
                  ? "bg-[#0b2340] text-white dark:bg-[#007cc3]"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-[#007cc3] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-900">
          <Search className="h-3.5 w-3.5 text-[#007cc3]" />
          {[1.8, 2.4, 3.0].map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoom(z)}
              className={cn(
                "cursor-pointer rounded-full px-2 py-0.5 font-mono transition",
                zoom === z
                  ? "bg-[#007cc3] text-white"
                  : "text-slate-500 hover:text-[#0b2340] dark:text-slate-300",
              )}
            >
              {z}x
            </button>
          ))}
        </div>
      </div>

      <Lens
        zoomFactor={zoom}
        lensSize={205}
        className="border border-slate-200/80 shadow-[0_18px_46px_rgba(11,35,64,0.1)] dark:border-slate-800"
      >
        <div className="relative aspect-[16/9] w-full bg-slate-900">
          <img
            src={current.image}
            alt={current.label}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      </Lens>
    </div>
  );
}

export default CncLensInspector;
