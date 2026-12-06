"use client";

import React, { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StylishCarouselItem {
  src: string;
  title?: string;
  subtitle?: string;
  alt?: string;
}

export interface StylishCarouselProps {
  items: StylishCarouselItem[];
  initialIndex?: number;
  slideSize?: string;
  rotationDegrees?: number;
  inactiveScale?: number;
  yOffsetPercent?: number;
  className?: string;
}

export function StylishCarousel({
  items,
  initialIndex = 1,
  slideSize = "clamp(190px, 34vw, 275px)",
  rotationDegrees = 22,
  inactiveScale = 0.68,
  yOffsetPercent = 34,
  className,
}: StylishCarouselProps) {
  const clampedInitial = Math.max(0, Math.min(initialIndex, items.length - 1));
  const [activeIndex, setActiveIndex] = useState(clampedInitial);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, items.length - 1));
      setActiveIndex(clamped);
    },
    [items.length],
  );

  const toPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);
  const toNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  const spring = {
    type: "spring" as const,
    bounce: 0.16,
    duration: 0.72,
  };

  if (!items.length) return null;

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") toPrev();
        if (e.key === "ArrowRight") toNext();
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = touchStartX.current - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 40) {
          if (delta > 0) toNext();
          else toPrev();
        }
        touchStartX.current = null;
      }}
      className={cn(
        "relative flex w-full flex-col items-center overflow-hidden py-4 outline-none select-none",
        className,
      )}
      aria-label="Carousel Karya Siswa"
      role="region"
    >
      <div
        style={{ width: slideSize, aspectRatio: "1 / 1" }}
        className="relative mt-4"
      >
        <motion.div
          className="flex w-fit"
          animate={{ x: `${(-activeIndex * 100) / items.length}%` }}
          transition={spring}
        >
          {items.map((item, i) => {
            const offset = i - activeIndex;
            const isActive = offset === 0;

            return (
              <motion.div
                key={`${item.src}-${i}`}
                style={{ width: slideSize, aspectRatio: "1 / 1" }}
                className="flex shrink-0 flex-col items-center gap-2 will-change-transform"
                animate={{
                  rotate: offset * rotationDegrees,
                  scale: isActive ? 1 : inactiveScale,
                  y: `${Math.abs(offset) * (yOffsetPercent * 0.45)}%`,
                }}
                transition={spring}
              >
                <AnimatePresence mode="wait">
                  {item.title && isActive && (
                    <motion.div
                      key={`title-${i}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.22 }}
                      className="text-center"
                    >
                      <p className="text-xs font-bold tracking-wide whitespace-nowrap text-slate-900 sm:text-sm dark:text-white">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="text-[11px] font-medium text-[#007cc3] dark:text-sky-400">
                          {item.subtitle}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div
                  onClick={() => goTo(i)}
                  className={cn(
                    "relative h-full w-full overflow-hidden rounded-2xl shadow-2xl",
                    !isActive && "cursor-pointer",
                  )}
                >
                  <img
                    src={item.src}
                    alt={item.alt ?? item.title ?? `Slide ${i + 1}`}
                    draggable={false}
                    decoding="async"
                    className={cn(
                      "h-full w-full object-cover transition-[filter] duration-300",
                      !isActive && "brightness-75",
                    )}
                  />
                  {isActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-[#007cc3]"
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <div className="mt-10 flex items-center gap-3 rounded-full border border-slate-200 bg-white/85 px-3 py-1.5 shadow-md backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/85">
        <button
          type="button"
          aria-label="Sebelumnya"
          onClick={toPrev}
          disabled={activeIndex === 0}
          className="cursor-pointer rounded-full p-2 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {items.map((item, i) => (
            <motion.button
              key={`${item.title}-${i}`}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => goTo(i)}
              animate={{
                width: activeIndex === i ? 24 : 8,
                opacity: activeIndex === i ? 1 : 0.35,
              }}
              transition={{ type: "spring", bounce: 0.25, duration: 0.45 }}
              className="h-2 cursor-pointer rounded-full bg-[#007cc3] dark:bg-sky-400"
              style={{ minWidth: 8 }}
            />
          ))}
        </div>

        <button
          type="button"
          aria-label="Berikutnya"
          onClick={toNext}
          disabled={activeIndex === items.length - 1}
          className="cursor-pointer rounded-full p-2 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default StylishCarousel;
