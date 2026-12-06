import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#edf5ff] via-white to-white text-[#0b2340]">
      <Navbar variant="light" />
      <main className="mx-auto flex min-h-[78vh] max-w-2xl flex-col items-center justify-center px-6 pt-28 pb-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-1.5 text-xs font-bold tracking-wider text-[#007cc3] uppercase ring-1 ring-sky-200/80">
          404 · Halaman Tidak Ditemukan
        </span>

        <h1 className="font-display mt-5 text-3xl font-bold tracking-tight text-[#0b2340] sm:text-5xl">
          Tautan yang Anda cari belum tersedia.
        </h1>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
          Halaman mungkin sudah dipindahkan, berakhir masa tayangnya, atau
          terdapat salah ketik alamat URL. Silakan pilih tujuan resmi di bawah
          ini.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-[#0b2340] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#007cc3] sm:text-sm"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/berita"
            className="rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#0b2340] ring-1 ring-slate-200 transition hover:bg-slate-50 sm:text-sm"
          >
            Berita Sekolah
          </Link>
          <Link
            href="/pengumuman"
            className="rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#0b2340] ring-1 ring-slate-200 transition hover:bg-slate-50 sm:text-sm"
          >
            Pengumuman Resmi
          </Link>
          <Link
            href="/bursa-kerja"
            className="rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#0b2340] ring-1 ring-slate-200 transition hover:bg-slate-50 sm:text-sm"
          >
            Bursa Kerja BKK
          </Link>
        </div>
      </main>
    </div>
  );
}
