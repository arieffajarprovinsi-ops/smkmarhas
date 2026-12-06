"use client";

import { FileText, FolderOpen, Search, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { resolveMediaUrl } from "@/lib/api";
import { useAdmin } from "@/lib/admin-context";

export interface MediaAssetRecord {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  url: string;
  folder: string;
  createdAt: string;
}

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
  filterType = "all",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  filterType?: "all" | "image" | "pdf";
}) {
  const { adminRequest, isDark, showToast, showErrorToast, confirmAction, user } =
    useAdmin();
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [folderFilter, setFolderFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  const canDelete =
    user?.role === "SUPER_ADMIN" || user?.role === "HUMAS_EDITOR";

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminRequest<MediaAssetRecord[]>(
        "/admin/media?limit=80",
      );
      setAssets(list);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat pustaka media.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [adminRequest, showToast]);

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      void loadAssets();
    });
    return () => window.cancelAnimationFrame(id);
  }, [open, loadAssets]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const folders = useMemo(() => {
    const uniq = Array.from(new Set(assets.map((a) => a.folder || "general")));
    return ["ALL", ...uniq];
  }, [assets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((item) => {
      const isPdf = item.mimeType === "application/pdf";
      if (filterType === "image" && isPdf) return false;
      if (filterType === "pdf" && !isPdf) return false;
      if (folderFilter !== "ALL" && item.folder !== folderFilter) return false;
      if (q) {
        return (
          item.originalName.toLowerCase().includes(q) ||
          item.folder.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [assets, filterType, folderFilter, query]);

  const handleDelete = async (asset: MediaAssetRecord) => {
    const ok = await confirmAction({
      badgeText: "Hapus Berkas",
      title: `Hapus aset "${asset.originalName}"?`,
      description:
        "Berkas fisik di server dan catatan di Pustaka Media akan dihapus permanen.",
      confirmLabel: "Hapus Berkas",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/media/${asset.id}`, { method: "DELETE" });
      showToast("Berkas media dihapus.");
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    } catch (err) {
      showErrorToast(err, "Gagal menghapus berkas media.");
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pustaka Media Sekolah"
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border shadow-2xl ${
          isDark
            ? "border-white/10 bg-[#16191f] text-white"
            : "border-slate-200 bg-white text-[#111315]"
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            isDark ? "border-white/10" : "border-slate-100"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d8f664] text-[#111315]">
              <FolderOpen className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold">Pustaka Media SMK Marhas</h3>
              <p className="text-[11px] text-slate-400">
                Pilih foto atau dokumen PDF yang sudah diunggah tanpa duplikasi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition ${
              isDark
                ? "bg-white/10 text-slate-300 hover:bg-white/20"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div
          className={`flex flex-col gap-3 border-b px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
            isDark ? "border-white/[0.06]" : "border-slate-100"
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {folders.map((folder) => (
              <button
                key={folder}
                type="button"
                onClick={() => setFolderFilter(folder)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition ${
                  folderFilter === folder
                    ? isDark
                      ? "bg-[#d8f664] text-[#111315]"
                      : "bg-[#111315] text-white"
                    : isDark
                      ? "bg-white/[0.06] text-slate-300 hover:bg-white/12"
                      : "bg-[#f4f5f3] text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {folder === "ALL" ? "Semua Folder" : folder}
              </button>
            ))}
          </div>

          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${
              isDark
                ? "border-white/10 bg-white/[0.04]"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama berkas..."
              className="w-44 bg-transparent text-xs outline-none"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <p className="py-12 text-center text-xs text-slate-400">
              Memuat pustaka media...
            </p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300/60 py-14 text-center text-xs text-slate-400">
              Belum ada berkas media pada kategori ini. Unggah berkas baru lewat
              tombol Upload.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((asset) => {
                const isPdf = asset.mimeType === "application/pdf";
                const kb = Math.max(1, Math.round(asset.sizeBytes / 1024));
                return (
                  <div
                    key={asset.id}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border transition ${
                      isDark
                        ? "border-white/10 bg-white/[0.03] hover:border-[#d8f664]/60"
                        : "border-slate-200/80 bg-white hover:border-[#111315]/40 hover:shadow-md"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(asset.url);
                        onClose();
                      }}
                      className="flex flex-1 cursor-pointer flex-col text-left"
                    >
                      <div className="relative flex aspect-[16/11] w-full items-center justify-center overflow-hidden bg-slate-100">
                        {isPdf ? (
                          <div className="flex flex-col items-center gap-1 text-slate-600">
                            <FileText className="h-8 w-8 text-rose-500" />
                            <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                              PDF
                            </span>
                          </div>
                        ) : (
                          <img
                            src={resolveMediaUrl(asset.url)}
                            alt={asset.originalName}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        )}
                        <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
                          {asset.folder}
                        </span>
                      </div>

                      <div className="p-2.5">
                        <p className="truncate text-[11px] font-semibold">
                          {asset.originalName}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {kb} KB
                          {asset.width && asset.height
                            ? ` · ${asset.width}×${asset.height}`
                            : ""}
                        </p>
                      </div>
                    </button>

                    {canDelete && (
                      <button
                        type="button"
                        title="Hapus aset dari server"
                        onClick={() => void handleDelete(asset)}
                        className="absolute top-2 right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
