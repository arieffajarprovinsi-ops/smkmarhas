"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { API_BASE_URL, publicFetch } from "./api";

export interface SchoolSettingsData {
  general_info: {
    schoolName: string;
    shortTitle: string;
    npsn: string;
    accreditation: string;
    principalName: string;
    principalPhoto: string;
    tagline: string;
  };
  contact_info: {
    address: string;
    whatsapp: string;
    whatsappUrl: string;
    email: string;
    instagramUrl: string;
    tiktokUrl: string;
    youtubeUrl: string;
    facebookUrl: string;
    mapsEmbedUrl: string;
  };
  spmb_config: {
    academicYear: string;
    waveLabel: string;
    portalUrl: string;
    isOpen: boolean;
    highlightNote: string;
  };
  hero_stats: {
    activeStudents: string;
    industryPartners: string;
    absorptionRate: string;
    certifiedTeachers: string;
  };
}

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettingsData = {
  general_info: {
    schoolName: "SMK Marhas Margahayu",
    shortTitle: "SMK Pusat Keunggulan",
    npsn: "20227948",
    accreditation: "Terakreditasi A (Unggul)",
    principalName: "Hj. Siti Maryam, S.H., M.M.",
    principalPhoto: "/images/kepsek-cutout.webp",
    tagline:
      "Mencetak lulusan berakhlak mulia, kompeten secara teknis, dan siap bersaing di dunia industri modern.",
  },
  contact_info: {
    address:
      "Jl. Terusan Kopo No.385/299, Margahayu Sel., Kec. Margahayu, Kabupaten Bandung, Jawa Barat 40226",
    whatsapp: "+62 811-2120-040",
    whatsappUrl: "https://wa.me/628112120040",
    email: "smkmarhasmargahayu2004@gmail.com",
    instagramUrl: "https://www.instagram.com/marhasupdate/",
    tiktokUrl: "https://www.tiktok.com/@marhasupdate",
    youtubeUrl: "https://www.youtube.com/@smkmarhasmargahayu",
    facebookUrl:
      "https://www.facebook.com/search/top?q=SMK%20Marhas%20Margahayu",
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=SMK+MARHAS+Margahayu+Bandung&t=m&z=16&ie=UTF8&iwloc=&output=embed",
  },
  spmb_config: {
    academicYear: "2027/2028",
    waveLabel: "Gelombang 1 - Jalur Prestasi & Reguler Dibuka",
    portalUrl: "https://spmb.smkmarhas.sch.id/",
    isOpen: true,
    highlightNote:
      "Potongan Dana Pengembangan Pendidikan khusus pendaftar Gelombang 1.",
  },
  hero_stats: {
    activeStudents: "1.250+",
    industryPartners: "50+",
    absorptionRate: "94%",
    certifiedTeachers: "65+",
  },
};

interface SettingsContextValue {
  settings: SchoolSettingsData;
  trackAnalyticsHit: (
    metricKey: "page_views" | "news_reads" | "bkk_views" | "spmb_clicks",
  ) => void;
}

const SchoolSettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SCHOOL_SETTINGS,
  trackAnalyticsHit: () => undefined,
});

function mergeSettings(
  remote: Partial<Record<keyof SchoolSettingsData, Record<string, unknown>>>,
): SchoolSettingsData {
  return {
    general_info: {
      ...DEFAULT_SCHOOL_SETTINGS.general_info,
      ...(remote.general_info || {}),
    },
    contact_info: {
      ...DEFAULT_SCHOOL_SETTINGS.contact_info,
      ...(remote.contact_info || {}),
    },
    spmb_config: {
      ...DEFAULT_SCHOOL_SETTINGS.spmb_config,
      ...(remote.spmb_config || {}),
    },
    hero_stats: {
      ...DEFAULT_SCHOOL_SETTINGS.hero_stats,
      ...(remote.hero_stats || {}),
    },
  };
}

export function SchoolSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [settings, setSettings] = useState<SchoolSettingsData>(
    DEFAULT_SCHOOL_SETTINGS,
  );
  const lastTrackedPathRef = useRef<string | null>(null);

  const trackAnalyticsHit = useCallback(
    (metricKey: "page_views" | "news_reads" | "bkk_views" | "spmb_clicks") => {
      try {
        void fetch(`${API_BASE_URL}/public/analytics/hit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ metricKey }),
          keepalive: true,
        }).catch(() => undefined);
      } catch {
        // Ignore analytics network errors silently
      }
    },
    [],
  );

  useEffect(() => {
    let mounted = true;
    void publicFetch<
      Partial<Record<keyof SchoolSettingsData, Record<string, unknown>>>
    >("/public/settings").then((data) => {
      if (mounted && data) {
        setSettings(mergeSettings(data));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    trackAnalyticsHit("page_views");
  }, [pathname, trackAnalyticsHit]);

  const value = useMemo(
    () => ({ settings, trackAnalyticsHit }),
    [settings, trackAnalyticsHit],
  );

  return (
    <SchoolSettingsContext.Provider value={value}>
      {children}
    </SchoolSettingsContext.Provider>
  );
}

export function useSchoolSettings() {
  return useContext(SchoolSettingsContext);
}
