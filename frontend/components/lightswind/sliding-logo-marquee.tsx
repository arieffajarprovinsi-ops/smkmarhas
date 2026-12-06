"use client";

import React, { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Pause, Play } from "lucide-react";

export interface SlidingLogoMarqueeItem {
  id: string;
  content: React.ReactNode;
  href?: string;
}

export interface SlidingLogoMarqueeProps {
  items: SlidingLogoMarqueeItem[];
  speed?: number;
  pauseOnHover?: boolean;
  enableBlur?: boolean;
  blurIntensity?: number;
  height?: string;
  width?: string;
  gap?: string;
  scale?: number;
  direction?: "horizontal" | "vertical";
  autoPlay?: boolean;
  backgroundColor?: string;
  showGridBackground?: boolean;
  className?: string;
  onItemClick?: (item: SlidingLogoMarqueeItem) => void;
  enableSpillEffect?: boolean;
  animationSteps?: number;
  showControls?: boolean;
}

export function SlidingLogoMarquee({
  items,
  speed = 7,
  pauseOnHover = true,
  enableBlur = true,
  blurIntensity = 0.6,
  height = "128px",
  width = "100%",
  gap = "1.25rem",
  scale = 1,
  direction = "horizontal",
  autoPlay = true,
  backgroundColor = "transparent",
  showGridBackground = false,
  className,
  onItemClick,
  enableSpillEffect = false,
  animationSteps = 6,
  showControls = true,
}: SlidingLogoMarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isManualPlaying, setIsManualPlaying] = useState(autoPlay);
  const [isHovered, setIsHovered] = useState(false);

  const isRunning = isManualPlaying && !(pauseOnHover && isHovered);

  const handleItemClick = (item: SlidingLogoMarqueeItem) => {
    if (item.href) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    }
    onItemClick?.(item);
  };

  const togglePlayState = () => {
    setIsManualPlaying((prev) => !prev);
  };

  const blurDivs = Array.from({ length: animationSteps }, (_, index) => (
    <div
      key={index}
      style={{ "--index": index } as React.CSSProperties}
      className="pointer-events-none absolute inset-0"
    />
  ));

  const itemRenderer = (
    item: SlidingLogoMarqueeItem,
    index: number,
    isDuplicate: boolean
  ) => {
    const interactive = Boolean(item.href || onItemClick);

    return (
      <li
        key={`${item.id}-${index}-${isDuplicate ? "dup" : "orig"}`}
        aria-hidden={isDuplicate || undefined}
        className={cn(
          "sliding-marquee-item shrink-0 flex items-center text-slate-900",
          "transition-transform duration-200 ease-out",
          interactive &&
            "cursor-pointer hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007cc3] rounded-2xl"
        )}
        onClick={interactive ? () => handleItemClick(item) : undefined}
        role={interactive ? "button" : undefined}
        tabIndex={interactive && !isDuplicate ? 0 : undefined}
        onKeyDown={
          interactive
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleItemClick(item);
                }
              }
            : undefined
        }
      >
        {item.content}
      </li>
    );
  };

  return (
    <>
      <style>
        {`
        .sliding-marquee-container {
          --speed: ${speed};
          --gap: ${gap};
          --blur: ${blurIntensity};
          --blurs: ${animationSteps};
          --duration: calc(200s / var(--speed));
        }

        @keyframes marquee-horizontal {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }

        @keyframes marquee-vertical {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(0, -50%, 0); }
        }

        .sliding-marquee-list {
          display: flex;
          flex-shrink: 0;
          width: max-content;
          gap: var(--gap);
          padding-right: var(--gap);
          height: 100%;
          align-items: center;
          list-style-type: none;
          padding-left: 0;
          margin: 0;
          pointer-events: auto;
          animation: marquee-horizontal var(--duration) linear infinite paused;
          will-change: transform;
        }

        .sliding-marquee-resizable[data-direction="vertical"] .sliding-marquee-list {
          flex-direction: column;
          width: 100%;
          height: max-content;
          padding-right: 0;
          padding-bottom: var(--gap);
          animation: marquee-vertical var(--duration) linear infinite paused;
        }

        [data-play-state="running"] .sliding-marquee-list {
          animation-play-state: running !important;
        }

        [data-play-state="paused"] .sliding-marquee-list {
          animation-play-state: paused !important;
        }

        .sliding-marquee-resizable {
          overflow: hidden;
          width: 100%;
          height: ${height};
          position: relative;
        }

        .sliding-marquee-inner {
          height: 100%;
          width: 100%;
          position: relative;
          -webkit-mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent);
          mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent);
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        .sliding-marquee-blur {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 12%;
          z-index: 2;
          pointer-events: none;
        }
        .sliding-marquee-blur--right { right: 0; }
        .sliding-marquee-blur--left { left: 0; rotate: 180deg; }
        .sliding-marquee-blur div {
          -webkit-mask-image: linear-gradient(90deg,
            transparent calc(var(--index) * calc((100 / var(--blurs)) * 1%)),
            black calc((var(--index) + 1) * calc((100 / var(--blurs)) * 1%)),
            black calc((var(--index) + 2) * calc((100 / var(--blurs)) * 1%)),
            transparent calc((var(--index) + 3) * calc((100 / var(--blurs)) * 1%)));
          mask-image: linear-gradient(90deg,
            transparent calc(var(--index) * calc((100 / var(--blurs)) * 1%)),
            black calc((var(--index) + 1) * calc((100 / var(--blurs)) * 1%)),
            black calc((var(--index) + 2) * calc((100 / var(--blurs)) * 1%)),
            transparent calc((var(--index) + 3) * calc((100 / var(--blurs)) * 1%)));
          backdrop-filter: blur(calc((var(--index, 0) * var(--blur, 0)) * 1px));
        }

        @media (prefers-reduced-motion: reduce) {
          .sliding-marquee-list {
            animation-play-state: paused !important;
          }
        }
        `}
      </style>

      <div
        ref={containerRef}
        className={cn("sliding-marquee-container relative", className)}
        style={{
          width,
          background: backgroundColor,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
        }}
        onMouseEnter={() => pauseOnHover && setIsHovered(true)}
        onMouseLeave={() => pauseOnHover && setIsHovered(false)}
      >
        {showGridBackground && (
          <div className="pointer-events-none absolute inset-0 opacity-5">
            <div className="h-full w-full bg-[radial-gradient(#4b5563_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>
        )}

        <div
          className="sliding-marquee-resizable"
          data-direction={direction}
          data-blurring={enableBlur}
          data-play-state={isRunning ? "running" : "paused"}
          data-spill={enableSpillEffect}
        >
          <div className="sliding-marquee-inner">
            {enableBlur && (
              <div className="sliding-marquee-blur sliding-marquee-blur--left">
                {blurDivs}
              </div>
            )}

            <ul className="sliding-marquee-list text-slate-900">
              {items.map((item, index) => itemRenderer(item, index, false))}
              {items.map((item, index) => itemRenderer(item, index, true))}
            </ul>

            {enableBlur && (
              <div className="sliding-marquee-blur sliding-marquee-blur--right">
                {blurDivs}
              </div>
            )}
          </div>
        </div>

        {showControls && (
          <button
            type="button"
            onClick={togglePlayState}
            className={cn(
              "absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full p-2 text-xs",
              "border border-slate-200/90 bg-white/95 text-slate-700 shadow-sm backdrop-blur-sm",
              "transition-colors hover:bg-slate-100 hover:text-slate-900",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007cc3]"
            )}
            aria-label={isManualPlaying ? "Jeda animasi logo mitra" : "Putar animasi logo mitra"}
            title={isManualPlaying ? "Jeda animasi" : "Putar animasi"}
          >
            {isManualPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </>
  );
}

export default SlidingLogoMarquee;
