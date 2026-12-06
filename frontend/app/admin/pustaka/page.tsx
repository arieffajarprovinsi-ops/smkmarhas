"use client";

import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Grid2X2,
  HardDrive,
  List,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import {
  MinimalPageHeader,
  MinimalSearchFilterBar,
  useMinimalAdminTheme,
} from "@/components/admin/AdminPrimitives";
import AdminSelect from "@/components/admin/AdminSelect";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/lib/admin-context";
import { resolveMediaUrl } from "@/lib/api";

interface DriveMediaItem {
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
  uploadedBy?: {
    fullName: string;
    email: string;
  } | null;
}

interface DriveLibraryResponse {
  items: DriveMediaItem[];
  total: number;
  hasMore: boolean;
  summary: {
    totalFiles: number;
    totalBytes: number;
    folders: string[];
  };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const FOLDER_DESTINATIONS = [
  { value: "general", label: "Umum (general)" },
  { value: "news", label: "Berita (news)" },
  { value: "announcements", label: "Pengumuman (announcements)" },
  { value: "achievements", label: "Prestasi (achievements)" },
  { value: "bkk", label: "Bursa Kerja (bkk)" },
  { value: "gallery", label: "Galeri Sekolah (gallery)" },
  { value: "teachers", label: "Guru & Staf (teachers)" },
];

export default function AdminPustakaPage() {
  const {
    adminRequest,
    showToast,
    showErrorToast,
    confirmAction,
    user,
  } = useAdmin();
  const { isDark, card, subtleCard } = useMinimalAdminTheme();

  const [items, setItems] = useState<DriveMediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [summary, setSummary] = useState({
    totalFiles: 0,
    totalBytes: 0,
    folders: [] as string[],
  });

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "pdf">("all");
  const [folderFilter, setFolderFilter] = useState("ALL");
  const [uploadFolder, setUploadFolder] = useState("general");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<DriveMediaItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const canDelete =
    user?.role === "SUPER_ADMIN" || user?.role === "HUMAS_EDITOR";

  const fetchLibrary = useCallback(
    async (opts?: { append?: boolean; offset?: number }) => {
      const append = opts?.append ?? false;
      const offset = opts?.offset ?? 0;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("q", search.trim());
        if (folderFilter !== "ALL") params.set("folder", folderFilter);
        if (typeFilter !== "all") params.set("type", typeFilter);
        params.set("skip", String(offset));
        params.set("take", "24");

        const res = await adminRequest<DriveLibraryResponse>(
          `/admin/media/library?${params.toString()}`,
        );
        setItems((prev) => (append ? [...prev, ...res.items] : res.items));
        setTotal(res.total);
        setHasMore(res.hasMore);
        setSummary(res.summary);
      } catch (err) {
        showErrorToast(err, "Gagal memuat daftar berkas Pustaka Media.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [adminRequest, folderFilter, search, showErrorToast, typeFilter],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchLibrary({ append: false, offset: 0 });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchLibrary]);

  // Smooth lazy-load on scroll using IntersectionObserver
  useEffect(() => {
    if (!hasMore || loadingMore || loading) return;
    const node = sentinelRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchLibrary({ append: true, offset: items.length });
        }
      },
      { rootMargin: "200px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [hasMore, loadingMore, loading, items.length, fetchLibrary]);

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    let successCount = 0;
    try {
      for (const file of Array.from(fileList)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", uploadFolder);
        await adminRequest("/admin/media/upload", {
          method: "POST",
          body: fd,
          isFormData: true,
        });
        successCount++;
      }
      showToast(
        successCount === 1
          ? "Berkas berhasil diunggah ke Pustaka Media."
          : `${successCount} berkas berhasil diunggah ke Pustaka Media.`,
      );
      await fetchLibrary({ append: false, offset: 0 });
    } catch (err) {
      showErrorToast(err, "Gagal mengunggah berkas ke Pustaka Media.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCopyUrl = async (item: DriveMediaItem) => {
    const url = resolveMediaUrl(item.url);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      showToast("Tautan berkas disalin ke clipboard.");
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === item.id ? null : curr));
      }, 2200);
    } catch {
      showToast("Gagal menyalin tautan secara otomatis.", "error");
    }
  };

  const handleDelete = async (item: DriveMediaItem) => {
    const ok = await confirmAction({
      badgeText: "Hapus Aset Drive",
      title: `Hapus "${item.originalName}" secara permanen?`,
      description:
        "Berkas fisik akan dihapus dari penyimpanan server. Pastikan tautan berkas ini tidak sedang dipakai pada artikel atau pengumuman aktif.",
      confirmLabel: "Hapus Permanen",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await adminRequest(`/admin/media/${item.id}`, { method: "DELETE" });
      showToast("Berkas berhasil dihapus dari Pustaka Media.");
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      setTotal((prev) => Math.max(0, prev - 1));
      if (previewItem?.id === item.id) setPreviewItem(null);
    } catch (err) {
      showErrorToast(err, "Gagal menghapus berkas media.");
    }
  };

  const folderOptions = useMemo(
    () => [
      { value: "ALL", label: "Semua Folder" },
      ...Array.from(
        new Set([...FOLDER_DESTINATIONS.map((f) => f.value), ...summary.folders]),
      ).map((folderName) => ({
        value: folderName,
        label: `Folder: ${folderName}`,
      })),
    ],
    [summary.folders],
  );

  return (
    <div className="space-y-5">
      <MinimalPageHeader
        title="Pustaka Media Sekolah"
        description="Penyimpanan terpusat gambar WebP teroptimasi dan dokumen PDF resmi (layaknya Google Drive) untuk dipakai ulang di seluruh portal."
        countLabel={`${summary.totalFiles} Berkas · ${formatBytes(summary.totalBytes)}`}
        actionLabel={uploading ? "Mengunggah..." : "Unggah Berkas"}
        onAction={() => fileInputRef.current?.click()}
      />

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,application/pdf"
        onChange={(e) => void handleUploadFiles(e.target.files)}
        className="hidden"
      />

      {/* Drive Storage Overview + Drag & Drop Uploader */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            void handleUploadFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col justify-between gap-4 rounded-[26px] border-2 border-dashed p-5 transition lg:col-span-8 sm:flex-row sm:items-center ${
            dragActive
              ? "border-[#0f6e47] bg-[#0f6e47]/10"
              : isDark
                ? "border-white/15 bg-white/[0.02]"
                : "border-slate-300 bg-white/75"
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#d8f664] text-[#111315]">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold">
                Seret &amp; lepas gambar atau dokumen PDF di sini
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Gambar otomatis dikonversi ke format WebP ringan (maks. 5 MB/gambar, PDF maks. 10 MB).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <AdminSelect
              value={uploadFolder}
              onChange={setUploadFolder}
              size="sm"
              pill
              className="w-48"
              ariaLabel="Folder tujuan unggahan"
              options={FOLDER_DESTINATIONS}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-full bg-[#111315] px-4 text-xs font-bold text-white transition hover:bg-[#252930] disabled:opacity-60"
            >
              <UploadCloud className="h-3.5 w-3.5 text-[#d8f664]" />
              {uploading ? "Mengunggah..." : "Pilih Berkas"}
            </button>
          </div>
        </div>

        <div
          className={`flex flex-col justify-between rounded-[26px] border p-5 lg:col-span-4 ${card}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f6e47]/12 text-[#0f6e47]">
                <HardDrive className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold">Kapasitas Pustaka</p>
                <p className="text-[11px] text-slate-400">
                  {summary.folders.length} folder aktif
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void fetchLibrary({ append: false, offset: 0 })}
              title="Muat ulang pustaka"
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition ${
                isDark
                  ? "border-white/10 text-slate-300 hover:bg-white/10"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="font-[family-name:var(--font-bricolage)] text-2xl font-bold">
              {formatBytes(summary.totalBytes)}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {summary.totalFiles} berkas tersimpan
            </span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar + View Switch */}
      <MinimalSearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama file atau folder..."
        tabs={[
          { key: "all", label: "Semua Berkas" },
          { key: "image", label: "Gambar" },
          { key: "pdf", label: "Dokumen PDF" },
        ]}
        activeTab={typeFilter}
        onTabChange={(k) => setTypeFilter(k as "all" | "image" | "pdf")}
        rightExtra={
          <div className="flex items-center gap-2">
            <AdminSelect
              value={folderFilter}
              onChange={setFolderFilter}
              pill
              size="sm"
              className="w-44"
              ariaLabel="Filter folder media"
              options={folderOptions}
            />
            <div
              className={`flex items-center rounded-full border p-0.5 ${
                isDark
                  ? "border-white/10 bg-white/[0.04]"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Tampilan Grid"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition ${
                  viewMode === "grid"
                    ? "bg-[#111315] text-white"
                    : "text-slate-400"
                }`}
              >
                <Grid2X2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title="Tampilan Daftar"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition ${
                  viewMode === "list"
                    ? "bg-[#111315] text-white"
                    : "text-slate-400"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        }
      />

      {/* Media Content (Grid or List + Skeletons + Lazy Load) */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className={`rounded-2xl border p-2.5 ${card}`}>
              <Skeleton className="aspect-[16/11] w-full rounded-xl" />
              <div className="mt-2.5 space-y-1.5">
                <Skeleton className="h-3.5 w-4/5" />
                <Skeleton className="h-2.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-[26px] border border-dashed py-16 text-center ${subtleCard}`}
        >
          <FolderOpen className="h-9 w-9 text-slate-400" />
          <p className="mt-3 text-sm font-bold">
            Belum ada berkas media pada filter ini
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Unggah gambar atau dokumen PDF baru agar bisa dipakai ulang kapan saja.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((item) => {
            const isPdf = item.mimeType === "application/pdf";
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border transition hover:border-[#0f6e47]/50 ${card}`}
              >
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="relative aspect-[16/11] w-full cursor-pointer overflow-hidden bg-slate-100 text-left"
                >
                  {isPdf ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-rose-50/70 text-rose-600">
                      <FileText className="h-8 w-8" />
                      <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold">
                        PDF
                      </span>
                    </div>
                  ) : (
                    <img
                      src={resolveMediaUrl(item.url)}
                      alt={item.originalName}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute top-2 left-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    {item.folder}
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <p
                      title={item.originalName}
                      className="truncate text-xs font-bold"
                    >
                      {item.originalName}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {formatBytes(item.sizeBytes)}
                      {item.width && item.height
                        ? ` · ${item.width}x${item.height}`
                        : ""}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1 border-t border-slate-100 pt-2 dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => void handleCopyUrl(item)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0f6e47]/10 px-2.5 py-1 text-[10px] font-bold text-[#0f6e47] transition hover:bg-[#0f6e47] hover:text-white"
                    >
                      {isCopied ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {isCopied ? "Disalin" : "Salin URL"}
                    </button>

                    <div className="flex items-center gap-1">
                      <a
                        href={resolveMediaUrl(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Buka di tab baru"
                        className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-500/10 hover:text-slate-700 dark:hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          title="Hapus permanen"
                          className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`overflow-hidden rounded-[24px] border ${card}`}>
          <table className="w-full text-left text-xs">
            <thead
              className={`border-b ${
                isDark
                  ? "border-white/[0.06] text-slate-400"
                  : "border-slate-100 text-slate-500"
              }`}
            >
              <tr>
                <th className="px-5 py-3.5 font-semibold">Berkas</th>
                <th className="px-4 py-3.5 font-semibold">Folder</th>
                <th className="px-4 py-3.5 font-semibold">Ukuran</th>
                <th className="px-4 py-3.5 font-semibold">Diunggah</th>
                <th className="px-5 py-3.5 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y ${
                isDark ? "divide-white/[0.06]" : "divide-slate-100"
              }`}
            >
              {items.map((item) => {
                const isPdf = item.mimeType === "application/pdf";
                return (
                  <tr key={item.id} className="hover:bg-slate-500/[0.03]">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="flex cursor-pointer items-center gap-3 text-left font-semibold hover:text-[#0f6e47]"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                          {isPdf ? (
                            <FileText className="h-4 w-4 text-rose-500" />
                          ) : (
                            <img
                              src={resolveMediaUrl(item.url)}
                              alt={item.originalName}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </span>
                        <span className="max-w-xs truncate">
                          {item.originalName}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-[11px] font-medium">
                        {item.folder}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-500">
                      {formatBytes(item.sizeBytes)}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopyUrl(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0f6e47]/10 px-2.5 py-1 text-[11px] font-bold text-[#0f6e47] hover:bg-[#0f6e47] hover:text-white"
                        >
                          <Copy className="h-3 w-3" />
                          Salin URL
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Lazy-load intersection sentinel */}
      <div ref={sentinelRef} className="flex items-center justify-center py-2">
        {loadingMore && (
          <p className="text-xs font-medium text-slate-400">
            Memuat berkas berikutnya ({items.length}/{total})...
          </p>
        )}
        {!loading && hasMore && !loadingMore && (
          <button
            type="button"
            onClick={() =>
              void fetchLibrary({ append: true, offset: items.length })
            }
            className="cursor-pointer rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold hover:bg-slate-100"
          >
            Muat lebih banyak ({items.length}/{total})
          </button>
        )}
      </div>

      {/* Preview & Info Modal */}
      <AdminModal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.originalName || "Pratinjau Berkas"}
        subtitle={`Folder ${previewItem?.folder || "general"} · ${previewItem ? formatBytes(previewItem.sizeBytes) : ""}`}
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="flex max-h-80 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100/70 p-2 dark:border-white/10 dark:bg-black/30">
              {previewItem.mimeType === "application/pdf" ? (
                <div className="flex flex-col items-center gap-2 py-10 text-rose-600">
                  <FileText className="h-12 w-12" />
                  <p className="text-xs font-bold">{previewItem.originalName}</p>
                </div>
              ) : (
                <img
                  src={resolveMediaUrl(previewItem.url)}
                  alt={previewItem.originalName}
                  className="max-h-72 w-auto rounded-xl object-contain"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className={`rounded-2xl border p-3 ${subtleCard}`}>
                <p className="text-[11px] text-slate-400">Tipe &amp; Dimensi</p>
                <p className="mt-0.5 font-semibold">
                  {previewItem.mimeType}
                  {previewItem.width && previewItem.height
                    ? ` (${previewItem.width} x ${previewItem.height})`
                    : ""}
                </p>
              </div>
              <div className={`rounded-2xl border p-3 ${subtleCard}`}>
                <p className="text-[11px] text-slate-400">Diunggah Oleh</p>
                <p className="mt-0.5 truncate font-semibold">
                  {previewItem.uploadedBy?.fullName || "Admin Portal"}
                </p>
              </div>
            </div>

            <div className={`rounded-2xl border p-3 ${subtleCard}`}>
              <p className="text-[11px] text-slate-400">URL Publik Berkas</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate font-mono text-[11px]">
                  {resolveMediaUrl(previewItem.url)}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(previewItem)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#111315] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#252930]"
                >
                  <Copy className="h-3 w-3 text-[#d8f664]" />
                  Salin
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={resolveMediaUrl(previewItem.url)}
                target="_blank"
                rel="noopener noreferrer"
                download={previewItem.originalName}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6e47] px-4 py-2 text-xs font-bold text-white hover:bg-[#094e32]"
              >
                <Download className="h-3.5 w-3.5" />
                Buka / Unduh Berkas
              </a>

              {canDelete && (
                <button
                  type="button"
                  onClick={() => void handleDelete(previewItem)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus Permanen
                </button>
              )}
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
