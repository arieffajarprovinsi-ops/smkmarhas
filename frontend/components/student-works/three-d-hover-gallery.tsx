"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GalleryWorkItem {
  url: string;
  title: string;
  category: string;
  description: string;
  glow?: string;
}

export interface ThreeDHoverGalleryProps {
  items: GalleryWorkItem[];
  itemHeight?: number;
  gap?: number;
  perspective?: number;
  hoverScale?: number;
  className?: string;
}

export function ThreeDHoverGallery({
  items,
  itemHeight = 400,
  gap = 10,
  perspective = 1100,
  hoverScale = 1.05,
  className,
}: ThreeDHoverGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const safeItems = useMemo(() => items.slice(0, 7), [items]);

  return (
    <div
      className={cn(
        "flex w-full items-center justify-center overflow-x-auto overflow-y-hidden py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      onMouseLeave={() => setActiveIndex(null)}
    >
      <div
        ref={containerRef}
        className="flex w-full min-w-[620px] items-center justify-center px-2"
        style={{
          perspective: `${perspective}px`,
          transformStyle: "preserve-3d",
          gap: `${gap}px`,
        }}
      >
        {safeItems.map((item, index) => {
          const isActive = activeIndex === index;

          return (
            <motion.div
              key={`${item.title}-${index}`}
              role="button"
              tabIndex={0}
              onClick={() => setActiveIndex(index)}
              onMouseEnter={() => setActiveIndex(index)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveIndex(index);
                }
              }}
              aria-label={item.title}
              aria-pressed={isActive}
              layout
              animate={{
                rotateY:
                  activeIndex === null
                    ? 0
                    : index < activeIndex
                      ? 18
                      : index > activeIndex
                        ? -18
                        : 0,
              }}
              transition={{
                layout: { type: "spring", stiffness: 120, damping: 20 },
                rotateY: { type: "spring", stiffness: 100, damping: 18 },
              }}
              style={{
                height: `${itemHeight}px`,
                zIndex: isActive ? 20 : 10,
                flex: isActive ? 4.8 : 1,
                minWidth: isActive ? "250px" : "62px",
                transformStyle: "preserve-3d",
              }}
              className={cn(
                "relative cursor-pointer overflow-hidden rounded-2xl border transition-colors duration-300 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007cc3]",
                isActive
                  ? "border-sky-300/80 shadow-xl dark:border-sky-500/50"
                  : "border-slate-200/60 brightness-75 grayscale-[0.2] dark:border-slate-800/60",
              )}
            >
              {isActive && item.glow && (
                <div
                  className="pointer-events-none absolute inset-0 z-10 rounded-2xl"
                  style={{
                    boxShadow: `inset 0 0 22px ${item.glow}, 0 0 14px ${item.glow}`,
                  }}
                />
              )}

              <motion.div
                animate={{ scale: isActive ? hoverScale : 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 h-full w-full"
                style={{
                  backgroundImage: `url(${item.url})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />

              <div
                className={cn(
                  "absolute inset-0 z-[2] bg-gradient-to-t transition-opacity duration-300",
                  isActive
                    ? "from-black/90 via-black/45 to-black/10 opacity-100"
                    : "from-black/65 via-transparent to-transparent opacity-55",
                )}
              />

              <div className="absolute inset-0 z-[4] flex flex-col justify-end overflow-hidden p-5 text-white">
                <AnimatePresence mode="wait">
                  {isActive && (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.22 }}
                      className="flex w-full flex-col items-start"
                    >
                      <h4 className="font-display text-base font-bold leading-snug text-white sm:text-lg">
                        {item.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 max-w-sm text-xs leading-relaxed text-slate-200">
                        {item.description}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default ThreeDHoverGallery;
