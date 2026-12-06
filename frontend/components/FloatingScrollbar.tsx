"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export default function FloatingScrollbar() {
  const pathname = usePathname();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const metricsRef = useRef({
    maxScroll: 0,
    maxTop: 1,
    thumbH: 44,
    scrollable: false,
  });
  const dragStateRef = useRef<{
    startY: number;
    startScrollTop: number;
  } | null>(null);

  const [thumbHeight, setThumbHeight] = useState(0);
  const [thumbTop, setThumbTop] = useState(0);
  const [scrollable, setScrollable] = useState(false);
  const [active, setActive] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Recompute layout dimensions only on resize / DOM height changes, never on every scroll tick
  const measureLayout = useCallback(() => {
    const doc = document.documentElement;
    const winH = window.innerHeight;
    const totalH = doc.scrollHeight;
    const maxScroll = totalH - winH;

    if (maxScroll <= 4) {
      metricsRef.current.scrollable = false;
      setScrollable(false);
      return;
    }

    const trackH = trackRef.current?.clientHeight ?? Math.max(winH - 8, 100);
    const ratio = winH / totalH;
    const nextThumbH = Math.max(Math.round(trackH * ratio), 44);
    const maxTop = Math.max(trackH - nextThumbH, 1);
    const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

    metricsRef.current = {
      maxScroll,
      maxTop,
      thumbH: nextThumbH,
      scrollable: true,
    };

    setScrollable(true);
    setThumbHeight((prev) => (prev === nextThumbH ? prev : nextThumbH));
    setThumbTop(Math.round(progress * maxTop));
  }, []);

  const syncScrollPosition = useCallback(() => {
    const { maxScroll, maxTop, scrollable: canScroll } = metricsRef.current;
    if (!canScroll || maxScroll <= 0) return;
    const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    const nextTop = Math.round(progress * maxTop);
    setThumbTop((prev) => (prev === nextTop ? prev : nextTop));
  }, []);

  const flashActive = useCallback(() => {
    setActive((prev) => (prev ? prev : true));
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setActive(false);
    }, 1200);
  }, []);

  useEffect(() => {
    // Skip attaching desktop floating scrollbar listeners on small mobile screens
    if (window.matchMedia("(max-width: 767px)").matches) {
      return;
    }

    let rafId = 0;
    let resizeRaf = 0;

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          syncScrollPosition();
        });
      }
      flashActive();
    };

    const onResize = () => {
      if (!resizeRaf) {
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0;
          measureLayout();
        });
      }
    };

    onResize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, [pathname, measureLayout, syncScrollPosition, flashActive]);

  useEffect(() => {
    if (!dragging) return;

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      const { maxScroll, maxTop } = metricsRef.current;
      if (!drag || maxScroll <= 0) return;

      const deltaY = e.clientY - drag.startY;
      const scrollDelta = (deltaY / maxTop) * maxScroll;
      window.scrollTo({
        top: Math.min(Math.max(drag.startScrollTop + scrollDelta, 0), maxScroll),
        behavior: "instant",
      });
    };

    const onPointerUp = () => {
      dragStateRef.current = null;
      setDragging(false);
      flashActive();
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [dragging, flashActive]);

  const handleThumbPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    dragStateRef.current = {
      startY: e.clientY,
      startScrollTop: window.scrollY,
    };
    setDragging(true);
    setActive(true);
  };

  const handleTrackPointerDown = (e: React.PointerEvent) => {
    const track = trackRef.current;
    const { maxScroll, thumbH } = metricsRef.current;
    if (!track || maxScroll <= 0) return;
    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - thumbH / 2;
    const maxTop = Math.max(rect.height - thumbH, 1);
    const ratio = Math.min(Math.max(clickY / maxTop, 0), 1);

    window.scrollTo({
      top: ratio * maxScroll,
      behavior: "smooth",
    });
    flashActive();
  };

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      onPointerDown={handleTrackPointerDown}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => {
        if (!dragging) flashActive();
      }}
      className={`fixed top-1 right-0 bottom-1 z-[60] hidden w-3 cursor-pointer items-start justify-end bg-transparent select-none md:flex transition-opacity duration-300 ${
        !scrollable
          ? "pointer-events-none opacity-0"
          : dragging || active
            ? "opacity-100"
            : "opacity-85 hover:opacity-100"
      }`}
    >
      <div
        onPointerDown={handleThumbPointerDown}
        style={{
          height: `${thumbHeight}px`,
          transform: `translate3d(0, ${thumbTop}px, 0)`,
        }}
        className={`rounded-l-full bg-white/95 shadow-[0_2px_10px_rgba(15,23,42,0.32)] ring-1 ring-slate-900/25 transition-[width,background-color] duration-150 ${
          dragging
            ? "w-2.5 bg-white"
            : "w-1.5 hover:w-2.5 hover:bg-white"
        }`}
      />
    </div>
  );
}
