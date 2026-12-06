"use client";

import {
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderOpen,
  Loader2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

interface UploadedPdfResponse {
  url: string;
  mimeType: string;
  sizeBytes: number;
}

export default function DocumentUploadField({
  label,
  value,
  onChange,
  folder = "documents",
  placeholder = "Tautan eksternal atau unggah dokumen PDF (maks. 10 MB)",
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: string;
  placeholder?: string;
}) {
  const { adminRequest, isDark, showToast } = useAdmin();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [metaNote, setMetaNote] = useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setMetaNote(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const uploaded = await adminRequest<UploadedPdfResponse>(
        "/admin/media/upload",
        {
          method: "POST",
          body: formData,
          isFormData: true,
        },
      );
      onChange(uploaded.url);
      const kb = Math.max(1, Math.round(uploaded.sizeBytes / 1024));
      setMetaNote(`PDF Terunggah (${kb} KB)`);
      showToast("Dokumen PDF berhasil diunggah.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengunggah dokumen PDF.",
        "error",
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          className={`text-xs font-medium ${
            isDark ? "text-slate-300" : "text-slate-700"
          }`}
        >
          {label}
        </label>
        {metaNote && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
            <CheckCircle2 className="h-3 w-3" />
            {metaNote}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-rose-400"
              : "border-slate-200 bg-rose-50/70 text-rose-600"
          }`}
        >
          <FileText className="h-4 w-4" />
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`h-10 min-w-0 flex-1 rounded-xl border px-3.5 text-xs transition outline-none ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-white placeholder:text-slate-500 focus:border-white/30"
              : "border-slate-200 bg-slate-50/70 text-[#0e1726] placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
          }`}
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => void handleUpload(e.target.files?.[0])}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          title="Pilih PDF dari Pustaka Media"
          className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
            isDark
              ? "border-white/12 bg-white/6 text-slate-200 hover:bg-white/12"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Pustaka</span>
        </button>

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
            isDark
              ? "border-white/12 bg-white/8 text-white hover:bg-white/14"
              : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
          } disabled:opacity-50`}
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          <span>{uploading ? "Unggah..." : "PDF"}</span>
        </button>

        {value.trim() && (
          <a
            href={resolveMediaUrl(value)}
            target="_blank"
            rel="noopener noreferrer"
            title="Pratinjau dokumen"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#111315] px-3 text-xs font-semibold text-white transition hover:bg-[#2a2f38]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={onChange}
        filterType="pdf"
      />
    </div>
  );
}
