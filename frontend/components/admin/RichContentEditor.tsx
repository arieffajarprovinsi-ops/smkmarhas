"use client";

import {
  Bold,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  PenLine,
  Quote,
} from "lucide-react";
import { useRef, useState } from "react";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import RichContentRenderer from "@/components/RichContentRenderer";
import { useAdmin } from "@/lib/admin-context";

export default function RichContentEditor({
  label,
  value,
  onChange,
  rows = 8,
  required = false,
  placeholder = "Tulis isi artikel atau edaran di sini. Gunakan bilah alat di atas untuk Subjudul, Tebal, Daftar, Kutipan, atau Sisipkan Gambar.",
}: {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  rows?: number;
  required?: boolean;
  placeholder?: string;
}) {
  const { isDark } = useAdmin();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [pickerOpen, setPickerOpen] = useState(false);

  const insertTag = (before: string, after: string, fallbackText: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${fallbackText}${after}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || fallbackText;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const caret = start + before.length + selected.length + after.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const handleInsertLink = () => {
    const url = window.prompt("Masukkan alamat tautan (https://...):", "https://");
    if (!url || !url.trim()) return;
    insertTag(`<a href="${url.trim()}">`, "</a>", "Teks Tautan");
  };

  const handleInsertImage = (mediaUrl: string) => {
    const caption = window.prompt("Keterangan gambar (opsional):", "") || "";
    const figureHtml = caption.trim()
      ? `\n<figure><img src="${mediaUrl}" alt="${caption.trim()}" /><figcaption>${caption.trim()}</figcaption></figure>\n`
      : `\n<figure><img src="${mediaUrl}" alt="Dokumentasi SMK Marhas" /></figure>\n`;
    insertTag(figureHtml, "", "");
  };

  const toolbarBtn = `inline-flex h-7 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${
    isDark
      ? "text-slate-300 hover:bg-white/10 hover:text-white"
      : "text-slate-600 hover:bg-slate-200/70 hover:text-[#111315]"
  }`;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          className={`text-xs font-medium ${
            isDark ? "text-slate-300" : "text-slate-700"
          }`}
        >
          {label}
        </label>

        <div
          className={`inline-flex rounded-full p-0.5 text-[11px] font-semibold ${
            isDark ? "bg-white/[0.06]" : "bg-[#f4f5f3]"
          }`}
        >
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition ${
              mode === "edit"
                ? isDark
                  ? "bg-[#d8f664] text-[#111315]"
                  : "bg-[#111315] text-white"
                : "text-slate-500"
            }`}
          >
            <PenLine className="h-3 w-3" />
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition ${
              mode === "preview"
                ? isDark
                  ? "bg-[#d8f664] text-[#111315]"
                  : "bg-[#111315] text-white"
                : "text-slate-500"
            }`}
          >
            <Eye className="h-3 w-3" />
            Pratinjau
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-2xl border ${
          isDark
            ? "border-white/10 bg-white/[0.03]"
            : "border-slate-200 bg-white"
        }`}
      >
        {/* Formatting Toolbar */}
        {mode === "edit" && (
          <div
            className={`flex flex-wrap items-center gap-1 border-b px-2.5 py-2 ${
              isDark
                ? "border-white/[0.08] bg-white/[0.03]"
                : "border-slate-100 bg-slate-50/80"
            }`}
          >
            <button
              type="button"
              title="Subjudul Utama (H2)"
              onClick={() => insertTag("\n<h2>", "</h2>\n", "Subjudul Bagian")}
              className={toolbarBtn}
            >
              <Heading2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Subjudul Kecil (H3)"
              onClick={() => insertTag("\n<h3>", "</h3>\n", "Poin Pembahasan")}
              className={toolbarBtn}
            >
              <Heading3 className="h-3.5 w-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-slate-300/60" />
            <button
              type="button"
              title="Tebal (Bold)"
              onClick={() => insertTag("<strong>", "</strong>", "teks tebal")}
              className={toolbarBtn}
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Miring (Italic)"
              onClick={() => insertTag("<em>", "</em>", "teks miring")}
              className={toolbarBtn}
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-slate-300/60" />
            <button
              type="button"
              title="Daftar Poin"
              onClick={() =>
                insertTag(
                  "\n<ul>\n  <li>",
                  "</li>\n  <li>Poin kedua</li>\n</ul>\n",
                  "Poin pertama",
                )
              }
              className={toolbarBtn}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Daftar Bernomor"
              onClick={() =>
                insertTag(
                  "\n<ol>\n  <li>",
                  "</li>\n  <li>Langkah kedua</li>\n</ol>\n",
                  "Langkah pertama",
                )
              }
              className={toolbarBtn}
            >
              <ListOrdered className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Kutipan (Blockquote)"
              onClick={() =>
                insertTag(
                  "\n<blockquote>",
                  "</blockquote>\n",
                  "Kutipan pernyataan narasumber atau kepala sekolah.",
                )
              }
              className={toolbarBtn}
            >
              <Quote className="h-3.5 w-3.5" />
            </button>
            <span className="mx-0.5 h-4 w-px bg-slate-300/60" />
            <button
              type="button"
              title="Sisipkan Tautan"
              onClick={handleInsertLink}
              className={toolbarBtn}
            >
              <Link2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Sisipkan Gambar dari Pustaka Media"
              onClick={() => setPickerOpen(true)}
              className={`${toolbarBtn} gap-1`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span className="hidden text-[11px] sm:inline">Gambar</span>
            </button>
          </div>
        )}

        {mode === "edit" ? (
          <textarea
            ref={textareaRef}
            rows={rows}
            required={required}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`w-full resize-y bg-transparent px-3.5 py-3 text-xs leading-relaxed outline-none sm:text-[13px] ${
              isDark
                ? "text-white placeholder:text-slate-500"
                : "text-[#0e1726] placeholder:text-slate-400"
            }`}
          />
        ) : (
          <div className="min-h-[160px] bg-white p-5 text-[#0b2340]">
            {value.trim() ? (
              <RichContentRenderer content={value} />
            ) : (
              <p className="text-xs text-slate-400">
                Belum ada konten untuk dipratinjau.
              </p>
            )}
          </div>
        )}
      </div>

      <p className="text-[11px] text-slate-400">
        Mendukung teks biasa (pisahkan paragraf dengan baris kosong) maupun
        format HTML kaya dari bilah alat. Semua HTML otomatis disanitasi aman di
        server.
      </p>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleInsertImage}
        filterType="image"
      />
    </div>
  );
}
