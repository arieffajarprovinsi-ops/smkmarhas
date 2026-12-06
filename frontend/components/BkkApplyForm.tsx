"use client";

import { FormEvent, useState } from "react";
import EditorialSelect from "@/components/EditorialSelect";
import { API_BASE_URL, type ApiEnvelope } from "@/lib/api";

interface ApplySuccessData {
  submitted: boolean;
  applicationId?: string;
  trackingCode?: string;
  jobTitle?: string;
  companyName?: string;
}

export default function BkkApplyForm({
  jobSlugOrId,
  defaultMajor = "PPLG",
}: {
  jobSlugOrId: string;
  defaultMajor?: string;
}) {
  const [applicantName, setApplicantName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [batchClass, setBatchClass] = useState("");
  const [major, setMajor] = useState(
    defaultMajor === "Teknik Mesin" ? "Teknik Mesin" : "PPLG",
  );
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ApplySuccessData | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !whatsapp.trim()) return;

    if (cvFile && cvFile.size > 3 * 1024 * 1024) {
      setErrorMsg("Ukuran berkas CV PDF tidak boleh melebihi 3 MB.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append("applicantName", applicantName.trim());
      formData.append("whatsapp", whatsapp.trim());
      if (email.trim()) formData.append("email", email.trim());
      if (batchClass.trim()) formData.append("batchClass", batchClass.trim());
      formData.append("major", major);
      if (portfolioUrl.trim()) {
        formData.append("portfolioUrl", portfolioUrl.trim());
      }
      if (coverNote.trim()) formData.append("coverNote", coverNote.trim());
      if (cvFile) formData.append("cvFile", cvFile);

      const res = await fetch(
        `${API_BASE_URL}/public/bkk-jobs/${encodeURIComponent(jobSlugOrId)}/apply`,
        {
          method: "POST",
          body: formData,
        },
      );
      const json = (await res.json()) as ApiEnvelope<ApplySuccessData>;

      if (!res.ok || !json.success) {
        setErrorMsg(
          json.userMessage ||
            json.message ||
            "Pendaftaran belum berhasil diproses. Periksa kembali isian Anda lalu coba lagi.",
        );
        return;
      }

      setResult(json.data);
      setApplicantName("");
      setWhatsapp("");
      setEmail("");
      setBatchClass("");
      setPortfolioUrl("");
      setCoverNote("");
      setCvFile(null);
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server BKK SMK Marhas.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-5 text-emerald-900">
        <p className="text-sm font-bold">
          Pendaftaran Kandidat Berhasil Dicatat!
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
          Tim BKK SMK Marhas akan menghubungi WhatsApp Anda untuk jadwal
          pemberkasan dan pembekalan seleksi. Simpan Kode Lamaran berikut untuk
          memantau status seleksi secara mandiri:
        </p>

        {result.trackingCode && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 ring-1 ring-emerald-200">
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Kode Lamaran Resmi
              </p>
              <p className="font-mono text-base font-bold text-[#0b2340]">
                {result.trackingCode}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard
                  .writeText(result.trackingCode || "")
                  .catch(() => undefined);
                setCopiedCode(true);
                window.setTimeout(() => setCopiedCode(false), 2000);
              }}
              className="cursor-pointer rounded-full bg-[#0b2340] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#007cc3]"
            >
              {copiedCode ? "Tersalin ✓" : "Salin Kode"}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      <input
        type="text"
        required
        value={applicantName}
        onChange={(e) => setApplicantName(e.target.value)}
        placeholder="Nama Lengkap Pelamar *"
        className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:bg-white focus:outline-none sm:text-sm"
      />
      <input
        type="tel"
        required
        value={whatsapp}
        onChange={(e) => setWhatsapp(e.target.value)}
        placeholder="Nomor WhatsApp Aktif (08xx) *"
        className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:bg-white focus:outline-none sm:text-sm"
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email Aktif (opsional)"
        className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:bg-white focus:outline-none sm:text-sm"
      />
      <input
        type="text"
        value={batchClass}
        onChange={(e) => setBatchClass(e.target.value)}
        placeholder="Kelas / Tahun Lulus (misal: Alumni 2025)"
        className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:bg-white focus:outline-none sm:text-sm"
      />
      <EditorialSelect
        value={major}
        onChange={setMajor}
        className="w-full"
        options={[
          { value: "PPLG", label: "Jurusan PPLG" },
          { value: "Teknik Mesin", label: "Teknik Mesin Plus Otomotif" },
        ]}
      />
      <input
        type="url"
        value={portfolioUrl}
        onChange={(e) => setPortfolioUrl(e.target.value)}
        placeholder="Tautan Portofolio / GitHub / LinkedIn (opsional)"
        className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:bg-white focus:outline-none sm:text-sm"
      />

      <div className="sm:col-span-2">
        <label className="block text-[11px] font-semibold text-slate-600">
          Lampirkan CV / Resume PDF (Opsional, maks. 3 MB)
        </label>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => setCvFile(e.target.files?.[0] || null)}
          className="mt-1 block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-[#007cc3] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#00649e]"
        />
        {cvFile && (
          <p className="mt-1 text-[11px] font-medium text-emerald-700">
            Berkas terpilih: {cvFile.name} ({Math.round(cvFile.size / 1024)} KB)
          </p>
        )}
      </div>

      <textarea
        rows={2}
        value={coverNote}
        onChange={(e) => setCoverNote(e.target.value)}
        placeholder="Catatan singkat kompetensi / pengalaman PKL (opsional)..."
        className="sm:col-span-2 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-[#0b2340] placeholder:text-slate-400 focus:border-[#007cc3] focus:bg-white focus:outline-none sm:text-sm"
      />

      {errorMsg && (
        <div className="sm:col-span-2 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="sm:col-span-2 cursor-pointer rounded-xl bg-[#007cc3] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#0069a6] disabled:opacity-60 sm:text-sm"
      >
        {submitting ? "Mengirim Pendaftaran..." : "Kirim Pendaftaran Kandidat"}
      </button>
    </form>
  );
}
