import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { AdminProvider } from "@/lib/admin-context";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Executive Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={bricolage.variable}>
      <Suspense fallback={<div className="h-screen w-screen bg-[#f4f5f3]" />}>
        <AdminProvider>
          <AdminShell>{children}</AdminShell>
        </AdminProvider>
      </Suspense>
    </div>
  );
}
