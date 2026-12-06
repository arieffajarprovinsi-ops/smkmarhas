"use client";

import React, {
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { cn } from "@/lib/utils";

interface ScrollVelocityContextType {
  getVelocity: () => number;
}

const ThreeDScrollTriggerContext =
  React.createContext<ScrollVelocityContextType>({
    getVelocity: () => 0,
  });

export function ThreeDScrollTriggerContainer({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const targetVelocityRef = useRef(0);
  const lastScrollY = useRef(0);
  const lastTime = useRef(0);
  const decayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    lastTime.current = performance.now();

    const handleScroll = () => {
      const now = performance.now();
      const dt = now - lastTime.current;
      if (dt <= 0) return;

      const currentScrollY = window.scrollY;
      const deltaY = currentScrollY - lastScrollY.current;
      const instantVelocity = (deltaY / Math.max(8, dt)) * 1000;
      targetVelocityRef.current = Math.max(
        -2200,
        Math.min(2200, instantVelocity),
      );

      lastScrollY.current = currentScrollY;
      lastTime.current = now;

      if (decayTimeoutRef.current) clearTimeout(decayTimeoutRef.current);
      decayTimeoutRef.current = setTimeout(() => {
        targetVelocityRef.current = 0;
      }, 60);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (decayTimeoutRef.current) clearTimeout(decayTimeoutRef.current);
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      getVelocity: () => targetVelocityRef.current,
    }),
    [],
  );

  return (
    <ThreeDScrollTriggerContext.Provider value={contextValue}>
      <div
        className={cn(
          "relative w-full overflow-hidden [perspective:1200px]",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </ThreeDScrollTriggerContext.Provider>
  );
}

export interface ThreeDScrollTriggerRowProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  baseVelocity?: number;
  direction?: 1 | -1;
  tiltEffect?: boolean;
}

export function ThreeDScrollTriggerRow({
  children,
  baseVelocity = 4,
  direction = 1,
  tiltEffect = true,
  className,
  ...props
}: ThreeDScrollTriggerRowProps) {
  const context = useContext(ThreeDScrollTriggerContext);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const singleBlockRef = useRef<HTMLDivElement | null>(null);

  const xRef = useRef(0);
  const unitWidthRef = useRef(0);
  const smoothVelocityRef = useRef(0);
  const smoothTiltRef = useRef(0);
  const isInViewRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const startAnimationRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const measure = () => {
      if (singleBlockRef.current) {
        const rect = singleBlockRef.current.getBoundingClientRect();
        unitWidthRef.current =
          rect.width || singleBlockRef.current.offsetWidth || 0;
      }
    };
    measure();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && singleBlockRef.current) {
      ro = new ResizeObserver(measure);
      ro.observe(singleBlockRef.current);
    }
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [children]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      isInViewRef.current = true;
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        const wasInView = isInViewRef.current;
        isInViewRef.current = Boolean(entry && entry.isIntersecting);
        if (isInViewRef.current && !wasInView && startAnimationRef.current) {
          startAnimationRef.current();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (!isInViewRef.current) return;

      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targetVelocity = context?.getVelocity() || 0;
      const lerpFactor = 1 - Math.exp(-12 * dt);
      smoothVelocityRef.current +=
        (targetVelocity - smoothVelocityRef.current) * lerpFactor;

      const unitWidth = unitWidthRef.current;
      if (unitWidth > 0) {
        const baseSpeed = Math.abs(baseVelocity) * 24;
        const scrollBoost = Math.abs(smoothVelocityRef.current) * 0.4;
        const isScrollingUp = smoothVelocityRef.current < -30;
        const effectiveDirection = direction * (isScrollingUp ? -1 : 1);
        const currentSpeed = effectiveDirection * (baseSpeed + scrollBoost);
        xRef.current =
          (((xRef.current + currentSpeed * dt) % unitWidth) + unitWidth) %
          unitWidth;

        let tiltTransform = "";
        if (tiltEffect) {
          const targetTilt = Math.max(
            -4,
            Math.min(4, (currentSpeed / 200) * 1.6),
          );
          const tiltLerp = 1 - Math.exp(-14 * dt);
          smoothTiltRef.current +=
            (targetTilt - smoothTiltRef.current) * tiltLerp;
          tiltTransform = ` skewX(${-smoothTiltRef.current}deg)`;
        }

        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${-xRef.current}px, 0, 0)${tiltTransform}`;
        }
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    startAnimationRef.current = () => {
      lastTime = performance.now();
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    if (isInViewRef.current) {
      startAnimationRef.current();
    }

    return () => {
      startAnimationRef.current = null;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [baseVelocity, direction, tiltEffect, context]);

  const childrenArray = useMemo(
    () => React.Children.toArray(children),
    [children],
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        "w-full overflow-hidden whitespace-nowrap [perspective:1200px]",
        className,
      )}
      {...props}
    >
      <div
        ref={trackRef}
        className="inline-flex transform-gpu will-change-transform select-none"
        style={{ transform: "translate3d(0, 0, 0)", contain: "layout paint" }}
      >
        <div ref={singleBlockRef} className="inline-flex shrink-0">
          {childrenArray}
        </div>
        <div className="inline-flex shrink-0" aria-hidden="true">
          {childrenArray}
        </div>
        <div className="inline-flex shrink-0" aria-hidden="true">
          {childrenArray}
        </div>
      </div>
    </div>
  );
}

export default ThreeDScrollTriggerRow;
