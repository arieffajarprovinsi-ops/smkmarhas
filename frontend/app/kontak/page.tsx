"use client";

import { FormEvent, useState } from "react";
import Navbar, { ArrowUpRightIcon } from "@/components/Navbar";
import { publicPost } from "@/lib/api";
import { useSchoolSettings } from "@/lib/settings-context";

export default function ContactPage() {
  const { settings, trackAnalyticsHit } = useSchoolSettings();
  const contact = settings.contact_info;
  const spmbUrl =
    settings.spmb_config.portalUrl || "https://spmb.smkmarhas.sch.id/";
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !email.trim() || !message.trim() || !agreed) {
      return;
    }
    setSubmitting(true);
    setErrorText(null);
    const res = await publicPost("/public/inquiries", {
      firstName: firstName.trim(),
      lastName: lastName.trim() || undefined,
      email: email.trim(),
      message: message.trim(),
      subject: "Pesan Halaman Kontak Website",
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorText(res.message || "Gagal mengirim pesan. Silakan coba lagi.");
      return;
    }
    setSubmitted(true);
    setFirstName("");
    setLastName("");
    setEmail("");
    setMessage("");
    setAgreed(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#edf4ff] via-[#e2edff] to-[#d6e6ff] text-[#0f172a]">
      {/* HERO SECTION (Consistent with homepage HeroSection + 2 uploaded group photos + centered SPMB CTA) */}
      <section className="relative h-screen min-h-[660px] w-full overflow-hidden bg-[#0a3c6b] select-none">
        <img
          src="/images/hero-marhas-bg.webp"
          alt="Gedung SMK Marhas Margahayu - SMK Pusat Keunggulan"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 z-0 h-full w-full origin-[50%_58%] scale-[1.1] object-cover object-center"
        />

        <div
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,34,66,0.38) 0%, rgba(6,34,66,0.06) 28%, rgba(6,34,66,0.08) 60%, rgba(5,14,26,0.55) 100%)",
          }}
        />

        {/* Left & Right Uploaded Student Cutouts (different poses flanking bottom edges) */}
        <img
          src="/images/contact-hero-left.webp"
          alt="Siswa-siswi jurusan PPLG dan Teknik Mesin SMK Marhas"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute bottom-0 -left-2 z-20 w-[49vw] max-w-[240px] object-contain object-bottom drop-shadow-lg sm:left-0 sm:h-[44vh] sm:w-auto sm:max-w-none sm:drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] md:h-[50vh] lg:left-3 lg:h-[56vh] xl:left-6 xl:h-[62vh]"
        />
        <img
          src="/images/contact-hero-right.webp"
          alt="Aktivitas belajar siswa SMK Marhas Margahayu"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute -right-2 bottom-0 z-20 w-[45vw] max-w-[220px] object-contain object-bottom drop-shadow-lg sm:right-0 sm:h-[44vh] sm:w-auto sm:max-w-none sm:drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)] md:h-[50vh] lg:right-3 lg:h-[56vh] xl:right-6 xl:h-[62vh]"
        />

        {/* Bottom Vignette for contrast */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-[36%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,16,30,0) 0%, rgba(6,14,26,0.38) 55%, rgba(5,12,22,0.68) 100%)",
          }}
        />

        <Navbar variant="hero" />

        {/* Centered Copy & Daftar SPMB CTA */}
        <div className="absolute inset-x-0 top-[15%] z-30 flex flex-col items-center px-5 text-center sm:top-auto sm:bottom-11 md:bottom-14">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-sky-300 uppercase drop-shadow">
            Layanan Resmi &bull; SMK Marhas Margahayu
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] sm:text-5xl">
            Hubungi Kami
          </h1>
          <p className="mt-3 max-w-md text-xs font-medium leading-relaxed text-white/95 drop-shadow sm:text-base">
            Informasi pendaftaran siswa baru (SPMB), kunjungan sekolah, dan
            kemitraan industri.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={spmbUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsHit("spmb_clicks")}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-semibold text-[#111827] shadow-[0_10px_28px_rgba(0,0,0,0.35)] transition hover:scale-[1.02] hover:bg-white/95 sm:text-sm"
            >
              <span>Daftar SPMB</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
            <a
              href="#form-kontak"
              className="inline-flex items-center rounded-full bg-white/18 px-6 py-3.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white/28 sm:text-sm"
            >
              Kirim Pesan &darr;
            </a>
          </div>
        </div>
      </section>

      {/* CONTACT FORM + POINTING-DOWN PHOTO + REAL SMK MARHAS SHORTCUTS */}
      <main
        id="form-kontak"
        className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20"
      >
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left Card: Contact Form */}
          <div className="flex flex-col justify-between rounded-[28px] bg-white p-7 shadow-[0_24px_60px_rgba(15,45,95,0.08)] sm:p-10 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#007cc3] sm:text-[13px]">
                Layanan Informasi Sekolah
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold leading-[1.18] tracking-tight text-[#0f172a] sm:text-3xl lg:text-[2.25rem]">
                Mari Berdiskusi, Hubungi Kami
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Punya pertanyaan seputar SPMB 2027, program keahlian PPLG &amp;
                Teknik Mesin, atau kerja sama BKK? Kirim pesan Anda sekarang.
              </p>

              <div className="my-6 h-px w-full bg-slate-100" />

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="first-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Nama Depan
                    </label>
                    <input
                      id="first-name"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Nama depan"
                      className="mt-1.5 w-full rounded-xl bg-slate-50 px-4 py-3 text-sm text-[#0f172a] placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#007cc3]/25 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="last-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Nama Belakang
                    </label>
                    <input
                      id="last-name"
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Nama belakang"
                      className="mt-1.5 w-full rounded-xl bg-slate-50 px-4 py-3 text-sm text-[#0f172a] placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#007cc3]/25 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1.5 w-full rounded-xl bg-slate-50 px-4 py-3 text-sm text-[#0f172a] placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#007cc3]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Pesan
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan pertanyaan atau pesan Anda di sini..."
                    className="mt-1.5 w-full resize-none rounded-xl bg-slate-50 px-4 py-3 text-sm text-[#0f172a] placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#007cc3]/25 focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-slate-500">
                  <input
                    type="checkbox"
                    required
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#007cc3] focus:ring-[#007cc3]"
                  />
                  <span>
                    Saya menyetujui ketentuan layanan komunikasi SMK Marhas
                    Margahayu
                  </span>
                </label>

                {errorText && (
                  <div className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                    {errorText}
                  </div>
                )}

                {submitted && (
                  <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                    Terima kasih! Pesan Anda telah kami terima di sistem layanan
                    SMK Marhas Margahayu dan akan segera ditindaklanjuti.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full cursor-pointer rounded-xl bg-[#007cc3] py-3.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(0,124,195,0.28)] transition hover:bg-[#00649e] active:scale-[0.99] disabled:opacity-60"
                >
                  {submitting ? "Mengirim Pesan..." : "Kirim Pesan"}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Pointing-Down Students Cutout + SMK Marhas Interactive Shortcuts */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            {/* Top Right: 3rd Uploaded Photo (All 3 Students Pointing Downward) */}
            <div className="relative flex min-h-[300px] flex-1 items-end justify-center overflow-hidden rounded-[28px] bg-[#d3e4ff] px-4 pt-6 shadow-[0_24px_60px_rgba(15,45,95,0.08)] sm:min-h-[340px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[22px] border-[#b7d1fb]/65"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[22px] border-[#b7d1fb]/50"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[22px] border-[#b7d1fb]/35"
              />

              <img
                src="/images/contact-students-down.webp"
                alt="Siswa-siswi SMK Marhas Margahayu menunjuk kontak sekolah"
                loading="lazy"
                decoding="async"
                className="relative z-10 max-h-[320px] w-auto object-contain object-bottom drop-shadow-md sm:max-h-[350px] sm:drop-shadow-[0_12px_24px_rgba(15,45,95,0.18)]"
              />
            </div>

            {/* Bottom Right: Official SMK Marhas Shortcuts */}
            <div className="rounded-[28px] bg-white p-5 shadow-[0_24px_60px_rgba(15,45,95,0.08)] sm:p-6">
              <div className="space-y-3">
                {/* Official Email */}
                <a
                  href={`mailto:${contact.email}`}
                  className="group flex items-center justify-between gap-4 rounded-2xl bg-slate-50/90 p-3.5 transition hover:bg-sky-50/80"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#007cc3]">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.9}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0f172a]">
                        Email Resmi SMK Marhas
                      </p>
                      <p className="truncate text-xs text-slate-500 sm:text-[13px]">
                        {contact.email}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#007cc3]" />
                </a>

                {/* Phone & WhatsApp Sekolah */}
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-2xl bg-slate-50/90 p-3.5 transition hover:bg-sky-50/80"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#007cc3]">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.9}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0f172a]">
                        WhatsApp &amp; Telepon
                      </p>
                      <p className="truncate text-xs text-slate-500 sm:text-[13px]">
                        {contact.whatsapp}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#007cc3]" />
                </a>

                {/* Portal SPMB & Instagram Shortcut */}
                <a
                  href="#peta-sekolah"
                  className="group flex items-center justify-between gap-4 rounded-2xl bg-slate-50/90 p-3.5 transition hover:bg-sky-50/80"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#007cc3]">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.9}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                      >
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0f172a]">
                        Kampus {settings.general_info.schoolName}
                      </p>
                      <p className="text-xs leading-relaxed text-slate-500 sm:text-[13px]">
                        {contact.address}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#007cc3]" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* MODERN SIMPLE GOOGLE MAPS + DIRECT LINK KE GOOGLE MAPS */}
        <section
          id="peta-sekolah"
          aria-label="Lokasi dan Peta Kampus SMK Marhas Margahayu"
          className="mt-10 rounded-[28px] bg-white p-5 shadow-[0_24px_60px_rgba(15,45,95,0.08)] sm:p-8"
        >
          <div className="flex flex-col justify-between gap-5 pb-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Peta Lokasi Kampus
              </p>
              <h2 className="font-display mt-1 text-xl font-bold tracking-tight text-[#0f172a] sm:text-2xl">
                Lokasi SMK Marhas Margahayu
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Jl. Terusan Kopo No.385/299, Margahayu Selatan, Kab. Bandung,
                Jawa Barat
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.google.com/maps/search/?api=1&query=SMK+MARHAS+Margahayu+Bandung"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-xs font-semibold text-[#0f172a] transition hover:bg-slate-200 sm:text-sm"
              >
                <span>Buka Google Maps</span>
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>

              <a
                href="https://www.google.com/maps/dir/?api=1&destination=SMK+MARHAS+Margahayu+Bandung"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#007cc3] px-5 py-3 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(0,124,195,0.25)] transition hover:bg-[#00649e] sm:text-sm"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
                <span>Maps (Rute)</span>
              </a>
            </div>
          </div>

          <div className="h-[380px] w-full overflow-hidden rounded-[22px] border border-slate-200/80 bg-slate-100 sm:h-[460px]">
            <iframe
              src="https://maps.google.com/maps?q=SMK+MARHAS+Margahayu+Bandung&t=m&z=16&ie=UTF8&iwloc=&output=embed"
              title="Peta Lokasi SMK Marhas Margahayu"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
        </section>
      </main>
    </div>
  );
}
