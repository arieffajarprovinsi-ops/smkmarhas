"use client";

import { CheckCircle2, FolderOpen, Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

interface UploadedMediaResponse {
  id: string;
  url: string;
  fullUrl: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  folder = "general",
  acceptPdf = false,
  placeholder = "/images/... atau unggah berkas",
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: string;
  acceptPdf?: boolean;
  placeholder?: string;
}) {
  const { adminRequest, isDark, showToast } = useAdmin();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [metaNote, setMetaNote] = useState<string | null>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setMetaNote(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const uploaded = await adminRequest<UploadedMediaResponse>(
        "/admin/media/upload",
        {
          method: "POST",
          body: formData,
          isFormData: true,
        },
      );

      onChange(uploaded.url);
      const kb = Math.max(1, Math.round(uploaded.sizeBytes / 1024));
      setMetaNote(
        uploaded.mimeType === "application/pdf"
          ? `PDF (${kb} KB)`
          : `WebP (${kb} KB)`,
      );
      showToast("Berkas berhasil dioptimasi & diunggah.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal mengunggah berkas.",
        "error",
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const previewSrc = resolveMediaUrl(value);
  const isPdf = value.toLowerCase().endsWith(".pdf");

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

      <div className="flex items-center gap-2">
        {value && !isPdf && (
          <div className="h-10 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100">
            <img
              src={previewSrc}
              alt=""
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        )}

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
          accept={
            acceptPdf
              ? "image/jpeg,image/png,image/webp,application/pdf"
              : "image/jpeg,image/png,image/webp"
          }
          onChange={(e) => void handleFileChange(e.target.files?.[0])}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          title="Pilih dari Pustaka Media"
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
          <span>{uploading ? "Proses..." : "Upload"}</span>
        </button>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={onChange}
        filterType={acceptPdf ? "all" : "image"}
      />
    </div>
  );
}
