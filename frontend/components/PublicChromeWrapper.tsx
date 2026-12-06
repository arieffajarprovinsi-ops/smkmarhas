"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import FloatingScrollbar from "@/components/FloatingScrollbar";
import Footer from "@/components/Footer";
import MobileSpmbCta from "@/components/MobileSpmbCta";
import { SchoolSettingsProvider } from "@/lib/settings-context";

function PublicChromeInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <SchoolSettingsProvider>
      <div className="flex-1">{children}</div>
      <MobileSpmbCta />
      <FloatingScrollbar />
      <Footer />
    </SchoolSettingsProvider>
  );
}

export default function PublicChromeWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="flex-1">{children}</div>}>
      <PublicChromeInner>{children}</PublicChromeInner>
    </Suspense>
  );
}
