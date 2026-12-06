"use client";

import { ArrowUpRightIcon } from "@/components/Navbar";
import { useSchoolSettings } from "@/lib/settings-context";

export default function MobileSpmbCta() {
  const { settings, trackAnalyticsHit } = useSchoolSettings();
  const spmbUrl =
    settings.spmb_config.portalUrl || "https://spmb.smkmarhas.sch.id/";

  return (
    <div className="fixed inset-x-0 bottom-5 z-40 flex items-center justify-center gap-2 px-4 sm:hidden">
      <a
        href={spmbUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackAnalyticsHit("spmb_clicks")}
        className="cursor-pointer rounded-full bg-white px-5 py-3 text-[12.5px] font-bold tracking-[0.01em] text-[#0d261c] shadow-[0_10px_28px_rgba(11,35,64,0.28)] ring-1 ring-slate-200/80 transition-transform active:scale-[0.98]"
      >
        Daftar SPMB Sekarang
      </a>
      <a
        href={spmbUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackAnalyticsHit("spmb_clicks")}
        aria-label="Buka portal pendaftaran SPMB SMK Marhas"
        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f4c430] text-[#0d261c] shadow-[0_10px_28px_rgba(11,35,64,0.28)] transition-transform active:scale-[0.97]"
      >
        <ArrowUpRightIcon className="h-4 w-4" />
      </a>
    </div>
  );
}
