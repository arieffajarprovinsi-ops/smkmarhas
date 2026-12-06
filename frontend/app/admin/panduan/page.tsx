"use client";

import {
  ArrowUp,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Globe,
  HardDrive,
  Info,
  Lightbulb,
  Lock,
  Megaphone,
  Newspaper,
  Plus,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdminModal from "@/components/admin/AdminModal";
import AdminSelect, { type AdminSelectOption } from "@/components/admin/AdminSelect";
import { useAdmin } from "@/lib/admin-context";
import { API_BASE_URL, resolveMediaUrl } from "@/lib/api";
import {
  DOC_PAGES,
  DOC_TABS,
  type DocCodeBlock,
  type DocEndpointRow,
  type DocPageItem,
  type DocTabId,
  formatDocPageAsMarkdown,
  parseUploadedMarkdownToSections,
} from "@/lib/admin-docs-data";

interface BackendDocRecord {
  id: string;
  slug: string;
  title: string;
  tab: DocTabId;
  groupName: string;
  summary: string | null;
  content: string;
  openapiSpec: Record<string, unknown> | null;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  fileUrl: string | null;
  updatedAt: string;
  uploadedBy?: {
    fullName: string;
    email: string;
  } | null;
}

const TAB_SELECT_OPTIONS: AdminSelectOption[] = [
  { value: "api", label: "API Reference", tone: "info" },
  { value: "tech", label: "Developer & Coding", tone: "accent" },
  { value: "guide", label: "Panduan Portal", tone: "success" },
];

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function renderPageIcon(name: DocPageItem["iconName"], className: string) {
  switch (name) {
    case "compass":
      return <Compass className={className} />;
    case "shield":
      return <ShieldCheck className={className} />;
    case "newspaper":
      return <Newspaper className={className} />;
    case "megaphone":
      return <Megaphone className={className} />;
    case "users":
      return <Users className={className} />;
    case "harddrive":
      return <HardDrive className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "settings":
      return <Settings className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "lock":
      return <Lock className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "server":
      return <Server className={className} />;
    case "database":
      return <Database className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

const METHOD_PILL: Record<DocEndpointRow["method"], string> = {
  GET: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  POST: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  PATCH: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  PUT: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  DELETE: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
};

function CodeShowcaseCard({
  blocks,
  onCopy,
}: {
  blocks: DocCodeBlock[];
  onCopy: (code: string, label: string) => void;
}) {
  const [tabIdx, setTabIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const safeIdx = tabIdx < blocks.length ? tabIdx : 0;
  const current = blocks[safeIdx];

  const handleCopy = () => {
    onCopy(current.code, current.label);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0d1117] text-slate-100 shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#141922] px-3.5 py-2">
        {blocks.length > 1 ? (
          <div className="flex items-center gap-1 overflow-x-auto">
            {blocks.map((b, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={`${b.label}-${idx}`}
                  type="button"
                  onClick={() => setTabIdx(idx)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition ${
                    active
                      ? "bg-white/12 font-semibold text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
            <span>{current.label}</span>
            <span className="font-mono text-[10px] uppercase text-slate-500">
              {current.language}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-white/[0.07] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-[1.65] text-slate-200">
        <code>{current.code}</code>
      </pre>
    </div>
  );
}

function EndpointSchemaRow({
  ep,
  isDark,
  muted,
  hairline,
  copiedPath,
  onCopyPath,
}: {
  ep: DocEndpointRow;
  isDark: boolean;
  muted: string;
  hairline: string;
  copiedPath: string | null;
  onCopyPath: (path: string) => void;
}) {
  const [schemaOpen, setSchemaOpen] = useState(false);
  const isPathCopied = copiedPath === ep.path;
  const hasSchema = Boolean(ep.schema);

  return (
    <div className="px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide ${METHOD_PILL[ep.method]}`}
        >
          {ep.method}
        </span>

        <button
          type="button"
          onClick={() => onCopyPath(ep.path)}
          title="Klik untuk menyalin path endpoint"
          className="group inline-flex cursor-pointer items-center gap-1.5 text-left font-mono text-[12.5px] font-semibold transition hover:opacity-80"
        >
          <span>{ep.path}</span>
          {isPathCopied ? (
            <Check className="h-3 w-3 text-emerald-500" />
          ) : (
            <Copy
              className={`h-3 w-3 opacity-0 transition group-hover:opacity-70 ${muted}`}
            />
          )}
        </button>

        <div className="ml-auto flex items-center gap-2">
          <span className={`font-mono text-[11px] ${muted}`}>{ep.auth}</span>

          {hasSchema && (
            <button
              type="button"
              onClick={() => setSchemaOpen((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                schemaOpen
                  ? isDark
                    ? "border-[#d8f664]/40 bg-[#d8f664]/12 text-[#d8f664]"
                    : "border-[#0f6e47]/35 bg-[#0f6e47]/10 text-[#0f6e47]"
                  : isDark
                    ? "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>Skema</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${
                  schemaOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>
      </div>

      <p
        className={`mt-1.5 text-[13px] leading-relaxed ${
          isDark ? "text-slate-400" : "text-slate-600"
        }`}
      >
        {ep.description}
      </p>

      {/* Expandable OpenAPI / Swagger Schema Panel */}
      {hasSchema && schemaOpen && ep.schema && (
        <div
          className={`mt-3.5 space-y-4 rounded-xl border p-3.5 text-xs ${hairline} ${
            isDark ? "bg-white/[0.02]" : "bg-slate-50/70"
          }`}
        >
          {/* Parameters */}
          {ep.schema.parameters && ep.schema.parameters.length > 0 && (
            <div>
              <p className={`mb-2 text-[10px] font-semibold tracking-wider uppercase ${muted}`}>
                Parameters
              </p>
              <div className={`divide-y ${isDark ? "divide-white/[0.06]" : "divide-slate-200/70"}`}>
                {ep.schema.parameters.map((param) => (
                  <div key={`${param.in}-${param.name}`} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="font-mono text-[12px] font-semibold">
                        {param.name}
                      </code>
                      <span className={`font-mono text-[11px] ${muted}`}>
                        {param.type} · in:{param.in}
                      </span>
                      {param.required && (
                        <span className="text-[10px] font-semibold text-rose-500">
                          required
                        </span>
                      )}
                    </div>
                    <p className={`mt-0.5 text-[12px] ${muted}`}>
                      {param.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Request Body Schema */}
          {ep.schema.requestFields && ep.schema.requestFields.length > 0 && (
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className={`text-[10px] font-semibold tracking-wider uppercase ${muted}`}>
                  Request Body · {ep.schema.requestSchemaName || "Payload"}
                </p>
                {ep.schema.contentType && (
                  <code className={`font-mono text-[10px] ${muted}`}>
                    {ep.schema.contentType}
                  </code>
                )}
              </div>
              <div className={`divide-y ${isDark ? "divide-white/[0.06]" : "divide-slate-200/70"}`}>
                {ep.schema.requestFields.map((field) => (
                  <div key={field.name} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="font-mono text-[12px] font-semibold">
                        {field.name}
                      </code>
                      <span className={`font-mono text-[11px] ${muted}`}>
                        {field.type}
                      </span>
                      {field.required ? (
                        <span className="text-[10px] font-semibold text-rose-500">
                          required
                        </span>
                      ) : (
                        <span className={`text-[10px] ${muted}`}>optional</span>
                      )}
                      {field.constraints && (
                        <span
                          className={`rounded px-1.5 py-0.2 font-mono text-[10px] ${
                            isDark
                              ? "bg-white/[0.06] text-slate-300"
                              : "bg-slate-200/70 text-slate-700"
                          }`}
                        >
                          {field.constraints}
                        </span>
                      )}
                    </div>
                    <p className={`mt-0.5 text-[12px] ${muted}`}>
                      {field.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Response Schema */}
          {ep.schema.responseFields && ep.schema.responseFields.length > 0 && (
            <div>
              <p className={`mb-2 text-[10px] font-semibold tracking-wider uppercase ${muted}`}>
                Response {ep.schema.responseStatus || 200} ·{" "}
                {ep.schema.responseSchemaName || "ApiEnvelope"}
              </p>
              <div className={`divide-y ${isDark ? "divide-white/[0.06]" : "divide-slate-200/70"}`}>
                {ep.schema.responseFields.map((rf) => (
                  <div key={rf.name} className="py-1.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="font-mono text-[12px] font-semibold">
                        {rf.name}
                      </code>
                      <span className={`font-mono text-[11px] ${muted}`}>
                        {rf.type}
                      </span>
                    </div>
                    <p className={`mt-0.5 text-[12px] ${muted}`}>
                      {rf.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminDocsReferencePage() {
  const {
    isDark,
    user,
    adminRequest,
    confirmAction,
    showToast,
    showErrorToast,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<DocTabId>("guide");
  const [selectedPageId, setSelectedPageId] = useState<string>(DOC_PAGES[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    DOC_PAGES[0].sections[0]?.id || "",
  );
  const [copiedPage, setCopiedPage] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  // Uploaded .md documents state
  const [uploadedDocs, setUploadedDocs] = useState<BackendDocRecord[]>([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<"file" | "paste">("file");
  const [uploading, setUploading] = useState(false);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [docTab, setDocTab] = useState<DocTabId>("api");
  const [docGroup, setDocGroup] = useState("Dokumen .md");
  const [docSummary, setDocSummary] = useState("");
  const [docMarkdownContent, setDocMarkdownContent] = useState("");
  const [docOpenApiJson, setDocOpenApiJson] = useState("");

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const canDeleteDoc =
    user?.role === "SUPER_ADMIN" || user?.role === "HUMAS_EDITOR";

  const loadUploadedDocs = useCallback(async () => {
    try {
      const list = await adminRequest<BackendDocRecord[]>("/admin/docs");
      setUploadedDocs(Array.isArray(list) ? list : []);
    } catch {
      // tetap tampilkan dokumentasi bawaan jika gagal memuat tambahan
    }
  }, [adminRequest]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadUploadedDocs();
    });
    return () => window.cancelAnimationFrame(id);
  }, [loadUploadedDocs]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/") return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allPages = useMemo<DocPageItem[]>(() => {
    const dynamicPages: DocPageItem[] = uploadedDocs.map((doc) => ({
      id: `uploaded-${doc.id}`,
      tab: (["guide", "api", "tech"].includes(doc.tab)
        ? doc.tab
        : "api") as DocTabId,
      group: doc.groupName || "Dokumen .md",
      eyebrow: doc.groupName || "Dokumen Unggahan",
      title: doc.title,
      subtitle:
        doc.summary || `Berkas dokumentasi ${doc.originalName}`,
      iconName: doc.mimeType === "application/json" ? "code" : "newspaper",
      intro:
        doc.summary ||
        `Dokumentasi teknis diunggah dari berkas ${doc.originalName}.`,
      sections: parseUploadedMarkdownToSections(doc.content, doc.openapiSpec),
      isUploadedDoc: true,
      uploadedMeta: {
        dbId: doc.id,
        originalName: doc.originalName,
        sizeBytes: doc.sizeBytes,
        fileUrl: doc.fileUrl,
        updatedAt: doc.updatedAt,
        uploadedByName: doc.uploadedBy?.fullName || doc.uploadedBy?.email,
        rawMarkdown: doc.content,
        openapiSpec: doc.openapiSpec,
      },
    }));

    return [...DOC_PAGES, ...dynamicPages];
  }, [uploadedDocs]);

  const pagesInTab = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allPages.filter((p) => p.tab === activeTab);
    if (!q) return list;
    return list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.group.toLowerCase().includes(q) ||
        p.intro.toLowerCase().includes(q) ||
        p.sections.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.paragraphs?.some((par) => par.toLowerCase().includes(q)) ||
            s.steps?.some((st) => st.toLowerCase().includes(q)) ||
            s.table?.rows.some((r) =>
              r.some((cell) => cell.toLowerCase().includes(q)),
            ) ||
            s.endpoints?.some(
              (ep) =>
                ep.path.toLowerCase().includes(q) ||
                ep.description.toLowerCase().includes(q),
            ),
        ),
    );
  }, [allPages, activeTab, searchQuery]);

  const groupedPages = useMemo(() => {
    const groups = new Map<string, DocPageItem[]>();
    for (const page of pagesInTab) {
      const existing = groups.get(page.group) || [];
      existing.push(page);
      groups.set(page.group, existing);
    }
    return Array.from(groups.entries());
  }, [pagesInTab]);

  const currentPage = useMemo(() => {
    const exactMatch = pagesInTab.find((p) => p.id === selectedPageId);
    if (exactMatch) return exactMatch;
    if (pagesInTab.length > 0) return pagesInTab[0];
    return allPages.find((p) => p.tab === activeTab) || DOC_PAGES[0];
  }, [pagesInTab, selectedPageId, allPages, activeTab]);

  const currentTabLabel =
    DOC_TABS.find((t) => t.id === activeTab)?.label || "Dokumentasi";

  const currentTabFullPages = useMemo(
    () => allPages.filter((p) => p.tab === activeTab),
    [allPages, activeTab],
  );
  const currentIndex = currentTabFullPages.findIndex(
    (p) => p.id === currentPage.id,
  );
  const prevPage =
    currentIndex > 0 ? currentTabFullPages[currentIndex - 1] : null;
  const nextPage =
    currentIndex >= 0 && currentIndex < currentTabFullPages.length - 1
      ? currentTabFullPages[currentIndex + 1]
      : null;

  const handleSelectTab = (tab: DocTabId) => {
    setActiveTab(tab);
    setSearchQuery("");
    setMobileMenuOpen(false);
    const firstPage = allPages.find((p) => p.tab === tab);
    if (firstPage) {
      setSelectedPageId(firstPage.id);
      setActiveSectionId(firstPage.sections[0]?.id || "");
    }
  };

  const handleSelectPage = (page: DocPageItem) => {
    setSelectedPageId(page.id);
    setMobileMenuOpen(false);
    setActiveSectionId(page.sections[0]?.id || "");
    const el = document.getElementById("docs-article-top");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const ids = currentPage.sections.map((s) => s.id);
    if (ids.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-15% 0px -68% 0px", threshold: 0.05 },
    );

    for (const id of ids) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [currentPage]);

  const copyText = async (text: string, toastMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(toastMsg);
    } catch {
      showToast("Gagal menyalin ke clipboard.", "error");
    }
  };

  const handleCopyMarkdown = async () => {
    await copyText(
      formatDocPageAsMarkdown(currentPage),
      `Halaman "${currentPage.title}" disalin sebagai Markdown.`,
    );
    setCopiedPage(true);
    window.setTimeout(() => setCopiedPage(false), 2000);
  };

  const handleCopyEndpoint = async (path: string) => {
    await copyText(path, `Endpoint disalin: ${path}`);
    setCopiedPath(path);
    window.setTimeout(() => setCopiedPath(null), 1600);
  };

  const resetUploadForm = () => {
    setDocFile(null);
    setDocTitle("");
    setDocGroup("Dokumen .md");
    setDocSummary("");
    setDocMarkdownContent("");
    setDocOpenApiJson("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitDocUpload = async (e: FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      let created: BackendDocRecord;
      if (uploadMode === "file") {
        if (!docFile) {
          showToast("Pilih berkas .md, .json, atau .yaml terlebih dahulu.", "error");
          setUploading(false);
          return;
        }
        const fd = new FormData();
        fd.append("file", docFile);
        fd.append("tab", docTab);
        if (docTitle.trim()) fd.append("title", docTitle.trim());
        if (docGroup.trim()) fd.append("groupName", docGroup.trim());
        if (docSummary.trim()) fd.append("summary", docSummary.trim());
        if (docOpenApiJson.trim()) fd.append("openapiSpec", docOpenApiJson.trim());

        created = await adminRequest<BackendDocRecord>("/admin/docs/upload", {
          method: "POST",
          body: fd,
          isFormData: true,
        });
      } else {
        if (!docTitle.trim() || !docMarkdownContent.trim()) {
          showToast("Judul dan isi Markdown wajib diisi.", "error");
          setUploading(false);
          return;
        }
        let parsedSpec: Record<string, unknown> | undefined;
        if (docOpenApiJson.trim()) {
          try {
            parsedSpec = JSON.parse(docOpenApiJson) as Record<string, unknown>;
          } catch {
            showToast("Format OpenAPI JSON tidak valid.", "error");
            setUploading(false);
            return;
          }
        }
        created = await adminRequest<BackendDocRecord>("/admin/docs/markdown", {
          method: "POST",
          body: JSON.stringify({
            title: docTitle.trim(),
            tab: docTab,
            groupName: docGroup.trim() || "Dokumen .md",
            summary: docSummary.trim() || undefined,
            content: docMarkdownContent,
            openapiSpec: parsedSpec,
          }),
        });
      }

      await loadUploadedDocs();
      setUploadModalOpen(false);
      resetUploadForm();
      setActiveTab(created.tab || docTab);
      setSelectedPageId(`uploaded-${created.id}`);
      showToast(`Dokumen "${created.title}" berhasil disimpan.`);
    } catch (err) {
      showErrorToast(err, "Gagal mengunggah berkas dokumentasi.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUploadedDoc = async (page: DocPageItem) => {
    if (!page.uploadedMeta?.dbId) return;
    const accepted = await confirmAction({
      title: "Hapus Dokumen Markdown Ini?",
      description: `Berkas "${page.title}" (${page.uploadedMeta.originalName}) akan dihapus dari database dan penyimpanan server.`,
      confirmLabel: "Ya, Hapus",
      tone: "danger",
      badgeText: "Hapus Dokumen",
    });
    if (!accepted) return;

    try {
      await adminRequest(`/admin/docs/${page.uploadedMeta.dbId}`, {
        method: "DELETE",
      });
      await loadUploadedDocs();
      const fallback = DOC_PAGES.find((p) => p.tab === activeTab) || DOC_PAGES[0];
      setSelectedPageId(fallback.id);
      showToast(`Dokumen "${page.title}" telah dihapus.`);
    } catch (err) {
      showErrorToast(err, "Gagal menghapus dokumen.");
    }
  };

  const handleDownloadMarkdown = (page: DocPageItem) => {
    if (page.uploadedMeta?.fileUrl) {
      window.open(resolveMediaUrl(page.uploadedMeta.fileUrl), "_blank", "noopener,noreferrer");
      return;
    }
    const md = formatDocPageAsMarkdown(page);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${page.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const surface = isDark
    ? "bg-[#111318] border-white/[0.08] text-slate-100"
    : "bg-white border-slate-200/80 text-slate-900";
  const hairline = isDark ? "border-white/[0.08]" : "border-slate-200/75";
  const muted = isDark ? "text-slate-400" : "text-slate-500";
  const modalInput = `mt-1.5 w-full rounded-xl border px-3.5 py-2 text-xs outline-none transition ${
    isDark
      ? "border-white/12 bg-[#181c24] text-white placeholder:text-slate-500 focus:border-[#d8f664]/60"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
  }`;

  return (
    <div
      id="docs-article-top"
      className={`overflow-hidden rounded-2xl border ${surface}`}
    >
      {/* Minimal OpenAI-Style Top Navigation Header */}
      <header
        className={`flex flex-col justify-between gap-3 border-b px-4 pt-3 pb-3 sm:px-6 lg:flex-row lg:items-center lg:py-0 ${hairline}`}
      >
        {/* Clean Underline Tabs */}
        <div className="flex items-center gap-5 overflow-x-auto">
          {DOC_TABS.map((t) => {
            const active = t.id === activeTab;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTab(t.id)}
                className={`relative cursor-pointer py-3.5 text-[13px] whitespace-nowrap transition ${
                  active
                    ? isDark
                      ? "font-semibold text-white"
                      : "font-semibold text-slate-950"
                    : isDark
                      ? "font-medium text-slate-400 hover:text-slate-200"
                      : "font-medium text-slate-500 hover:text-slate-900"
                }`}
              >
                {t.label}
                {active && (
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full ${
                      isDark ? "bg-[#d8f664]" : "bg-[#0f6e47]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Controls: OpenAPI Spec Link + Upload .md + Slash Search */}
        <div className="flex flex-wrap items-center gap-2 lg:py-2.5">
          <a
            href={`${API_BASE_URL}/docs/openapi.json`}
            target="_blank"
            rel="noopener noreferrer"
            title="Buka spesifikasi mesin OpenAPI 3.1.0 JSON"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition ${
              isDark
                ? "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                : "border-slate-200/90 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5 opacity-80" />
            <span>OpenAPI 3.1</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>

          <button
            type="button"
            onClick={() => {
              setDocTab(activeTab);
              setUploadModalOpen(true);
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              isDark
                ? "bg-[#d8f664] text-[#111315] hover:bg-[#c9eb50]"
                : "bg-[#111315] text-white hover:bg-[#22262b]"
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Unggah .md</span>
          </button>

          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search
              className={`pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 ${muted}`}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari skema / endpoint..."
              aria-label="Cari dokumentasi"
              className={`w-full rounded-lg border py-1.5 pr-7 pl-8 text-xs transition outline-none ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-slate-100 placeholder:text-slate-500 focus:border-white/25 focus:bg-white/[0.05]"
                  : "border-slate-200/90 bg-slate-50/70 text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
              }`}
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Bersihkan pencarian"
                className={`absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer ${muted}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd
                className={`pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border px-1.5 py-0.2 font-mono text-[10px] ${
                  isDark
                    ? "border-white/10 bg-white/[0.04] text-slate-500"
                    : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                /
              </kbd>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Compact Topic Selector */}
      <div className={`border-b px-4 py-2.5 lg:hidden ${hairline}`}>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between text-left text-xs font-semibold"
        >
          <span className="truncate">
            <span className={`mr-1.5 font-normal ${muted}`}>
              {currentPage.group}:
            </span>
            {currentPage.title}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform ${
              mobileMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {mobileMenuOpen && (
          <div className={`mt-2.5 space-y-3 border-t pt-3 ${hairline}`}>
            {groupedPages.map(([groupName, groupPages]) => (
              <div key={groupName}>
                <p className={`mb-1 text-[10px] font-semibold uppercase ${muted}`}>
                  {groupName}
                </p>
                <div className="space-y-0.5">
                  {groupPages.map((page) => {
                    const active = currentPage.id === page.id;
                    return (
                      <button
                        key={page.id}
                        type="button"
                        onClick={() => handleSelectPage(page)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${
                          active
                            ? isDark
                              ? "bg-white/10 font-semibold text-white"
                              : "bg-slate-100 font-semibold text-slate-950"
                            : muted
                        }`}
                      >
                        <span className="truncate">{page.title}</span>
                        {page.isUploadedDoc && (
                          <span className="font-mono text-[9px] uppercase opacity-75">
                            .md
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3-Column OpenAI Documentation Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[245px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_215px]">
        {/* Left Navigation Sidebar */}
        <aside className={`hidden border-r p-4 lg:block ${hairline}`}>
          <div className="sticky top-5 max-h-[calc(100vh-120px)] space-y-6 overflow-y-auto pr-1">
            {groupedPages.length === 0 ? (
              <p className={`py-6 text-xs ${muted}`}>
                Tidak ada hasil untuk &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              groupedPages.map(([groupName, groupPages]) => (
                <div key={groupName}>
                  <h3
                    className={`mb-1.5 px-2.5 text-[11px] font-semibold tracking-wide ${
                      isDark ? "text-slate-300" : "text-slate-900"
                    }`}
                  >
                    {groupName}
                  </h3>
                  <ul className="space-y-0.5">
                    {groupPages.map((page) => {
                      const active = currentPage.id === page.id;
                      return (
                        <li key={page.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectPage(page)}
                            className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition ${
                              active
                                ? isDark
                                  ? "bg-white/[0.08] font-semibold text-[#d8f664]"
                                  : "bg-[#0f6e47]/[0.08] font-semibold text-[#0f6e47]"
                                : isDark
                                  ? "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                                  : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-950"
                            }`}
                          >
                            {renderPageIcon(
                              page.iconName,
                              `h-3.5 w-3.5 shrink-0 ${
                                active
                                  ? isDark
                                    ? "text-[#d8f664]"
                                    : "text-[#0f6e47]"
                                  : "opacity-65"
                              }`,
                            )}
                            <span className="min-w-0 flex-1 truncate">
                              {page.title}
                            </span>
                            {page.isUploadedDoc && (
                              <span
                                className={`rounded px-1 py-0.2 font-mono text-[9px] uppercase ${
                                  isDark
                                    ? "bg-white/10 text-slate-300"
                                    : "bg-slate-200/80 text-slate-600"
                                }`}
                              >
                                md
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Center Main Reading Pane */}
        <article className="min-w-0 px-5 py-8 sm:px-9 lg:px-12">
          <div className="mx-auto max-w-[750px]">
            {/* Top Breadcrumb + Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs font-medium">
                <span className={muted}>{currentTabLabel}</span>
                <span className={muted}>/</span>
                <span
                  className={
                    isDark
                      ? "font-semibold text-[#d8f664]"
                      : "font-semibold text-[#0f6e47]"
                  }
                >
                  {currentPage.group}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadMarkdown(currentPage)}
                  title="Unduh sebagai berkas .md"
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    isDark
                      ? "border-white/10 text-slate-300 hover:bg-white/[0.05]"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>.md</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyMarkdown()}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    isDark
                      ? "border-white/10 text-slate-300 hover:bg-white/[0.05]"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {copiedPage ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>

                {currentPage.isUploadedDoc && canDeleteDoc && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteUploadedDoc(currentPage)}
                    title="Hapus dokumen unggahan"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-500 transition hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Clean OpenAI Title & Lead */}
            <h1 className="mt-3 font-[family-name:var(--font-bricolage)] text-2xl font-bold tracking-tight sm:text-[30px]">
              {currentPage.title}
            </h1>
            <p className={`mt-2 text-[15px] leading-relaxed ${muted}`}>
              {currentPage.subtitle}
            </p>

            {/* Uploaded Document Metadata Strip */}
            {currentPage.isUploadedDoc && currentPage.uploadedMeta && (
              <div
                className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border px-3.5 py-2 text-xs ${hairline} ${
                  isDark ? "bg-white/[0.02]" : "bg-slate-50"
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                  <FileText className="h-3.5 w-3.5 opacity-70" />
                  {currentPage.uploadedMeta.originalName}
                </span>
                <span className={muted}>
                  {formatKb(currentPage.uploadedMeta.sizeBytes)}
                </span>
                {currentPage.uploadedMeta.uploadedByName && (
                  <span className={muted}>
                    Oleh: {currentPage.uploadedMeta.uploadedByName}
                  </span>
                )}
              </div>
            )}

            <p
              className={`mt-5 border-b pb-6 text-sm leading-7 ${hairline} ${
                isDark ? "text-slate-300" : "text-slate-600"
              }`}
            >
              {currentPage.intro}
            </p>

            {/* Article Sections */}
            <div className="mt-8 space-y-11">
              {currentPage.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-20 space-y-4"
                >
                  <h2 className="font-[family-name:var(--font-bricolage)] text-[18px] font-semibold tracking-tight">
                    {section.title}
                  </h2>

                  {section.paragraphs?.map((para, idx) => (
                    <p
                      key={idx}
                      className={`text-sm leading-7 ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {para}
                    </p>
                  ))}

                  {/* Minimal Vertical Timeline Steps */}
                  {section.steps && section.steps.length > 0 && (
                    <ol className="relative ml-2.5 space-y-3.5 border-l border-slate-200 pl-6 dark:border-white/10">
                      {section.steps.map((step, idx) => (
                        <li
                          key={idx}
                          className={`relative text-sm leading-6 ${
                            isDark ? "text-slate-300" : "text-slate-700"
                          }`}
                        >
                          <span
                            className={`absolute -left-[35px] mt-0.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                              isDark
                                ? "bg-[#1e2430] text-[#d8f664] ring-4 ring-[#111318]"
                                : "bg-slate-100 text-slate-800 ring-4 ring-white"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {/* OpenAI Borderless Horizontal-Line Table */}
                  {section.table && (
                    <div className="overflow-x-auto pt-1">
                      <table className="w-full min-w-[500px] border-collapse text-left text-[13px]">
                        <thead>
                          <tr className={`border-b ${hairline}`}>
                            {section.table.headers.map((header) => (
                              <th
                                key={header}
                                className={`py-2.5 pr-4 text-[11px] font-semibold tracking-wider uppercase ${muted}`}
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody
                          className={`divide-y ${
                            isDark ? "divide-white/[0.06]" : "divide-slate-100"
                          }`}
                        >
                          {section.table.rows.map((row, rowIdx) => (
                            <tr key={rowIdx}>
                              {row.map((cell, cellIdx) => (
                                <td
                                  key={cellIdx}
                                  className={`py-3 pr-4 align-top leading-relaxed ${
                                    cellIdx === 0
                                      ? isDark
                                        ? "font-mono text-[12px] font-semibold text-slate-100"
                                        : "font-mono text-[12px] font-semibold text-slate-900"
                                      : isDark
                                        ? "text-slate-300"
                                        : "text-slate-600"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* OpenAI + Swagger Schema Endpoint List */}
                  {section.endpoints && section.endpoints.length > 0 && (
                    <div
                      className={`divide-y rounded-xl border ${hairline} ${
                        isDark ? "divide-white/[0.07]" : "divide-slate-200/75"
                      }`}
                    >
                      {section.endpoints.map((ep, idx) => (
                        <EndpointSchemaRow
                          key={`${ep.method}-${ep.path}-${idx}`}
                          ep={ep}
                          isDark={isDark}
                          muted={muted}
                          hairline={hairline}
                          copiedPath={copiedPath}
                          onCopyPath={(p) => void handleCopyEndpoint(p)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Tabbed OpenAI Dark Code Terminal */}
                  {section.codeBlocks && section.codeBlocks.length > 0 && (
                    <CodeShowcaseCard
                      blocks={section.codeBlocks}
                      onCopy={(code, label) =>
                        void copyText(code, `Kode "${label}" disalin.`)
                      }
                    />
                  )}

                  {/* Minimal Left-Accent Callout */}
                  {section.callouts?.map((c, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 rounded-r-xl border-l-2 py-3 pr-4 pl-3.5 text-[13px] leading-relaxed ${
                        c.tone === "info"
                          ? isDark
                            ? "border-sky-400 bg-sky-500/[0.07] text-sky-200"
                            : "border-sky-500 bg-sky-50/70 text-sky-950"
                          : isDark
                            ? "border-[#d8f664] bg-[#d8f664]/[0.06] text-slate-200"
                            : "border-[#0f6e47] bg-[#0f6e47]/[0.05] text-slate-800"
                      }`}
                    >
                      {c.tone === "info" ? (
                        <Info className="mt-0.5 h-4 w-4 shrink-0 opacity-80" />
                      ) : (
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 opacity-80" />
                      )}
                      <span>{c.text}</span>
                    </div>
                  ))}
                </section>
              ))}
            </div>

            {/* Minimal OpenAI Prev / Next Footer */}
            <div
              className={`mt-12 flex items-center justify-between gap-4 border-t pt-6 ${hairline}`}
            >
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => handleSelectPage(prevPage)}
                  className="group flex cursor-pointer flex-col items-start gap-1 text-left"
                >
                  <span className={`text-[11px] font-medium ${muted}`}>
                    Sebelumnya
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold group-hover:underline">
                    <ChevronLeft className="h-4 w-4" />
                    {prevPage.title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextPage ? (
                <button
                  type="button"
                  onClick={() => handleSelectPage(nextPage)}
                  className="group flex cursor-pointer flex-col items-end gap-1 text-right"
                >
                  <span className={`text-[11px] font-medium ${muted}`}>
                    Berikutnya
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold group-hover:underline">
                    {nextPage.title}
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </button>
              ) : (
                <div />
              )}
            </div>
          </div>
        </article>

        {/* Right Sticky Table of Contents ("On this page") */}
        <aside className="hidden p-5 xl:block">
          <div className="sticky top-6 space-y-3">
            <p className={`text-[11px] font-semibold ${muted}`}>
              Di halaman ini
            </p>
            <nav
              className={`border-l ${
                isDark ? "border-white/10" : "border-slate-200"
              }`}
            >
              {currentPage.sections.map((section) => {
                const active = activeSectionId === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className={`-ml-px block w-full cursor-pointer border-l py-1.5 pl-3.5 text-left text-xs leading-snug transition ${
                      active
                        ? isDark
                          ? "border-[#d8f664] font-semibold text-[#d8f664]"
                          : "border-[#0f6e47] font-semibold text-[#0f6e47]"
                        : isDark
                          ? "border-transparent text-slate-400 hover:text-slate-200"
                          : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {section.title}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => {
                const top = document.getElementById("docs-article-top");
                top?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 pt-2 text-[11px] font-medium transition ${muted} hover:underline`}
            >
              <ArrowUp className="h-3 w-3" />
              <span>Kembali ke atas</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Modal Unggah Dokumentasi .md / Skema OpenAPI */}
      <AdminModal
        open={uploadModalOpen}
        title="Unggah Dokumentasi .md & Skema API"
        subtitle="Tambahkan berkas .md, .markdown, .json, atau .yaml langsung ke referensi portal"
        onClose={() => setUploadModalOpen(false)}
        maxWidth="max-w-lg"
      >
        <form onSubmit={(e) => void handleSubmitDocUpload(e)} className="space-y-4">
          <div className="flex items-center gap-1.5 rounded-xl border p-1 dark:border-white/10">
            <button
              type="button"
              onClick={() => setUploadMode("file")}
              className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
                uploadMode === "file"
                  ? isDark
                    ? "bg-white/12 text-white"
                    : "bg-slate-900 text-white"
                  : muted
              }`}
            >
              Unggah Berkas (.md / .json)
            </button>
            <button
              type="button"
              onClick={() => setUploadMode("paste")}
              className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
                uploadMode === "paste"
                  ? isDark
                    ? "bg-white/12 text-white"
                    : "bg-slate-900 text-white"
                  : muted
              }`}
            >
              Tulis Markdown Langsung
            </button>
          </div>

          {uploadMode === "file" ? (
            <div>
              <label className="block text-xs font-medium">
                Berkas Dokumentasi (.md, .markdown, .txt, .json, .yaml - maks 5 MB)
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-6 text-center transition ${
                  isDark
                    ? "border-white/15 bg-white/[0.02] hover:border-[#d8f664]/50"
                    : "border-slate-300 bg-slate-50/70 hover:border-[#0f6e47]"
                }`}
              >
                <UploadCloud className={`h-6 w-6 ${muted}`} />
                <p className="text-xs font-semibold">
                  {docFile ? docFile.name : "Klik untuk memilih berkas .md / .json"}
                </p>
                <p className={`text-[11px] ${muted}`}>
                  {docFile
                    ? formatKb(docFile.size)
                    : "Judul & ringkasan otomatis dideteksi dari heading # H1"}
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.markdown,.txt,.json,.yaml,.yml"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium">Isi Markdown</label>
              <textarea
                rows={6}
                value={docMarkdownContent}
                onChange={(e) => setDocMarkdownContent(e.target.value)}
                placeholder={"# Judul Fitur / Endpoint\n\n## Skema Request\n| Field | Tipe |\n| --- | --- |\n| title | string |"}
                className={`${modalInput} font-mono`}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium">Tab Penempatan</label>
              <div className="mt-1.5">
                <AdminSelect
                  value={docTab}
                  options={TAB_SELECT_OPTIONS}
                  onChange={(v) => setDocTab(v as DocTabId)}
                  ariaLabel="Pilih tab dokumentasi"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium">Grup Sidebar</label>
              <input
                type="text"
                value={docGroup}
                onChange={(e) => setDocGroup(e.target.value)}
                placeholder="Mis. Dokumen .md / Modul Baru"
                className={modalInput}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium">
              Judul Halaman {uploadMode === "file" ? "(Opsional)" : "*"}
            </label>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder={
                uploadMode === "file"
                  ? "Kosongkan untuk membaca otomatis dari # Judul di file .md"
                  : "Masukkan judul halaman dokumentasi"
              }
              className={modalInput}
            />
          </div>

          <div>
            <label className="block text-xs font-medium">
              Lampiran Skema OpenAPI JSON (Opsional)
            </label>
            <textarea
              rows={3}
              value={docOpenApiJson}
              onChange={(e) => setDocOpenApiJson(e.target.value)}
              placeholder='{"type":"object","required":["title"],"properties":{"title":{"type":"string"}}}'
              className={`${modalInput} font-mono`}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUploadModalOpen(false)}
              className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-semibold ${
                isDark
                  ? "border-white/12 text-slate-300 hover:bg-white/5"
                  : "border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={uploading}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                isDark
                  ? "bg-[#d8f664] text-[#111315] hover:bg-[#c9eb50]"
                  : "bg-[#111315] text-white hover:bg-[#22262b]"
              }`}
            >
              {uploading ? "Menyimpan..." : "Simpan ke Dokumentasi"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
