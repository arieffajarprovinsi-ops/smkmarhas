"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { animate, easeOut, motion, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ThreeDImageRingProps {
  images: string[];
  width?: number;
  perspective?: number;
  imageDistance?: number;
  initialRotation?: number;
  animationDuration?: number;
  staggerDelay?: number;
  hoverOpacity?: number;
  containerClassName?: string;
  ringClassName?: string;
  imageClassName?: string;
  backgroundColor?: string;
  draggable?: boolean;
  mobileBreakpoint?: number;
  mobileScaleFactor?: number;
  inertiaPower?: number;
  inertiaTimeConstant?: number;
  inertiaVelocityMultiplier?: number;
}

export function ThreeDImageRing({
  images,
  width = 230,
  perspective = 1800,
  imageDistance = 360,
  initialRotation = 180,
  animationDuration = 0.9,
  staggerDelay = 0.06,
  hoverOpacity = 0.6,
  containerClassName,
  ringClassName,
  imageClassName,
  backgroundColor,
  draggable = true,
  mobileBreakpoint = 768,
  mobileScaleFactor = 0.72,
  inertiaPower = 0.75,
  inertiaTimeConstant = 280,
  inertiaVelocityMultiplier = 18,
}: ThreeDImageRingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const rotationY = useMotionValue(initialRotation);
  const startX = useRef<number>(0);
  const currentRotationY = useRef<number>(initialRotation);
  const isDragging = useRef<boolean>(false);
  const velocity = useRef<number>(0);

  const [currentScale, setCurrentScale] = useState(1);

  const angle = useMemo(
    () => (images.length > 0 ? 360 / images.length : 60),
    [images.length],
  );

  useEffect(() => {
    const unsubscribe = rotationY.on("change", (latestRotation) => {
      currentRotationY.current = latestRotation;
    });
    return () => unsubscribe();
  }, [rotationY]);

  useEffect(() => {
    const handleResize = () => {
      const nextScale =
        window.innerWidth <= mobileBreakpoint ? mobileScaleFactor : 1;
      setCurrentScale(nextScale);
    };
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [mobileBreakpoint, mobileScaleFactor]);

  const handleDrag = (event: MouseEvent | TouchEvent) => {
    if (!draggable || !isDragging.current) return;
    const clientX =
      "touches" in event
        ? (event as TouchEvent).touches[0]?.clientX ?? startX.current
        : (event as MouseEvent).clientX;
    const deltaX = clientX - startX.current;
    velocity.current = -deltaX * 0.48;
    rotationY.set(currentRotationY.current + velocity.current);
    startX.current = clientX;
  };

  const handleDragEnd = () => {
    isDragging.current = false;
    if (ringRef.current) {
      ringRef.current.style.cursor = "grab";
      currentRotationY.current = rotationY.get();
    }

    document.removeEventListener("mousemove", handleDrag);
    document.removeEventListener("mouseup", handleDragEnd);
    document.removeEventListener("touchmove", handleDrag);
    document.removeEventListener("touchend", handleDragEnd);

    const initial = rotationY.get();
    const velocityBoost = velocity.current * inertiaVelocityMultiplier;
    const target = initial + velocityBoost;

    animate(initial, target, {
      type: "inertia",
      velocity: velocityBoost,
      power: inertiaPower,
      timeConstant: inertiaTimeConstant,
      restDelta: 0.5,
      modifyTarget: (val) => Math.round(val / angle) * angle,
      onUpdate: (latest) => {
        rotationY.set(latest);
      },
    });

    velocity.current = 0;
  };

  const handleDragStart = (event: React.MouseEvent | React.TouchEvent) => {
    if (!draggable) return;
    isDragging.current = true;
    const clientX =
      "touches" in event ? event.touches[0].clientX : event.clientX;
    startX.current = clientX;
    rotationY.stop();
    velocity.current = 0;
    if (ringRef.current) {
      ringRef.current.style.cursor = "grabbing";
    }
    document.addEventListener("mousemove", handleDrag);
    document.addEventListener("mouseup", handleDragEnd);
    document.addEventListener("touchmove", handleDrag, { passive: true });
    document.addEventListener("touchend", handleDragEnd);
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-full w-full overflow-hidden select-none",
        containerClassName,
      )}
      style={{
        backgroundColor,
        transform: `scale(${currentScale})`,
        transformOrigin: "center center",
      }}
      onMouseDown={draggable ? handleDragStart : undefined}
      onTouchStart={draggable ? handleDragStart : undefined}
    >
      <div
        style={{
          perspective: `${perspective}px`,
          width: `${width}px`,
          height: `${Math.round(width * 1.26)}px`,
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <motion.div
          ref={ringRef}
          className={cn("absolute h-full w-full", ringClassName)}
          style={{
            transformStyle: "preserve-3d",
            rotateY: rotationY,
            cursor: draggable ? "grab" : "default",
          }}
        >
          {images.map((imageUrl, index) => (
            <motion.div
              key={`${imageUrl}-${index}`}
              className={cn(
                "absolute h-full w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-900 shadow-[0_18px_36px_rgba(11,35,64,0.16)]",
                imageClassName,
              )}
              style={{
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                willChange: "transform",
                rotateY: index * -angle,
                z: -imageDistance * currentScale,
                transformOrigin: `50% 50% ${imageDistance * currentScale}px`,
              }}
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                delay: index * staggerDelay,
                duration: animationDuration,
                ease: easeOut,
              }}
              onHoverStart={() => {
                if (isDragging.current || !ringRef.current) return;
                Array.from(ringRef.current.children).forEach((imgEl, i) => {
                  if (i !== index) {
                    (imgEl as HTMLElement).style.opacity = `${hoverOpacity}`;
                  }
                });
              }}
              onHoverEnd={() => {
                if (isDragging.current || !ringRef.current) return;
                Array.from(ringRef.current.children).forEach((imgEl) => {
                  (imgEl as HTMLElement).style.opacity = "1";
                });
              }}
            >
              <img
                src={imageUrl}
                alt={`Karya siswa ${index + 1}`}
                draggable={false}
                decoding="async"
                className="pointer-events-none h-full w-full object-cover object-center"
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

export default ThreeDImageRing;
