import Link from "next/link";
import Navbar from "@/components/Navbar";

type SubpageHeroBannerProps = {
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  metaTitle?: string;
  metaSub?: string;
  ctaLabel?: string;
  ctaHref?: string;
};

export default function SubpageHeroBanner({
  badge,
  title,
  subtitle,
  image,
  imageAlt,
  metaTitle = "SMK Marhas Margahayu",
  metaSub = "Pusat Keunggulan",
  ctaLabel,
  ctaHref,
}: SubpageHeroBannerProps) {
  return (
    <>
      <Navbar variant="hero" />

      <section
        aria-label={title}
        className="relative overflow-hidden border-b border-slate-200/80 bg-[#0a3c6b] pt-24 pb-0 sm:pt-28 lg:pt-32"
      >
        {/* Main Marhas Pure Sky & Clouds Background (no building in backdrop) */}
        <img
          src="/images/hero-sky-bg.webp"
          alt="Langit biru SMK Marhas Margahayu"
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,34,66,0.38) 0%, rgba(6,34,66,0.08) 38%, rgba(255,255,255,0.45) 82%, rgba(255,255,255,0.96) 100%)",
          }}
        />

        {/* Side Student Models brought closer toward center */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 z-10 hidden xl:left-4 xl:block 2xl:left-16"
        >
          <img
            src="/images/model-left.webp"
            alt="Siswi SMK Marhas Margahayu"
            decoding="async"
            className="h-[460px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.28)] 2xl:h-[520px]"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-10 hidden xl:right-4 xl:block 2xl:right-16"
        >
          <img
            src="/images/model-right.webp"
            alt="Siswi SMK Marhas Margahayu"
            decoding="async"
            className="h-[460px] w-auto object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,22,44,0.28)] 2xl:h-[520px]"
          />
        </div>

        {/* Centered Rounded Feature Banner */}
        <div className="relative z-20 mx-auto max-w-[1280px] px-5 pb-12 sm:px-8 sm:pb-14">
          <div className="group relative overflow-hidden rounded-[22px] bg-neutral-900 shadow-[0_20px_50px_rgba(15,23,42,0.14)] sm:rounded-[26px]">
            <div className="relative min-h-[380px] w-full sm:h-[440px] lg:h-[480px]">
              <img
                src={image}
                alt={imageAlt}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15"
              />

              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-6 sm:p-8 lg:p-10">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                  <div className="max-w-xl">
                    <span className="inline-flex rounded-full bg-white/20 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                      {badge}
                    </span>

                    <h1 className="font-display mt-3.5 text-2xl font-semibold leading-snug tracking-tight text-white sm:text-3xl lg:text-[2.15rem]">
                      {title}
                    </h1>

                    <p className="mt-2.5 line-clamp-2 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm">
                      {subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-[11px] font-bold text-white ring-1 ring-white/40 backdrop-blur-md">
                        SMK
                      </div>
                      <span className="text-xs font-medium text-white sm:text-sm">
                        {metaTitle}
                      </span>
                    </div>
                    <p className="text-xs text-white/80">{metaSub}</p>
                    {ctaLabel && ctaHref && (
                      ctaHref.startsWith("http") ? (
                        <a
                          href={ctaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0b2340] shadow-sm transition hover:bg-slate-100"
                        >
                          {ctaLabel}
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14" />
                            <path d="m12 5 7 7-7 7" />
                          </svg>
                        </a>
                      ) : (
                        <Link
                          href={ctaHref}
                          prefetch={false}
                          className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0b2340] shadow-sm transition hover:bg-slate-100"
                        >
                          {ctaLabel}
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14" />
                            <path d="m12 5 7 7-7 7" />
                          </svg>
                        </Link>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
