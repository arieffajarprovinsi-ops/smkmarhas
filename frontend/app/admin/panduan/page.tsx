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
  Globe,
  HardDrive,
  Info,
  Lightbulb,
  Lock,
  Megaphone,
  Newspaper,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAdmin } from "@/lib/admin-context";
import { API_BASE_URL } from "@/lib/api";
import {
  DOC_PAGES,
  DOC_TABS,
  type DocCodeBlock,
  type DocEndpointRow,
  type DocPageItem,
  type DocTabId,
  formatDocPageAsMarkdown,
} from "@/lib/admin-docs-data";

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

export default function AdminDocsReferencePage() {
  const { isDark, showToast } = useAdmin();

  const [activeTab, setActiveTab] = useState<DocTabId>("guide");
  const [selectedPageId, setSelectedPageId] = useState<string>(DOC_PAGES[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    DOC_PAGES[0].sections[0]?.id || "",
  );
  const [copiedPage, setCopiedPage] = useState(false);
  const [copiedBaseUrl, setCopiedBaseUrl] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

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

  const pagesInTab = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = DOC_PAGES.filter((p) => p.tab === activeTab);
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
  }, [activeTab, searchQuery]);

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
    return DOC_PAGES.find((p) => p.tab === activeTab) || DOC_PAGES[0];
  }, [pagesInTab, selectedPageId, activeTab]);

  const currentTabLabel =
    DOC_TABS.find((t) => t.id === activeTab)?.label || "Dokumentasi";

  const currentTabFullPages = useMemo(
    () => DOC_PAGES.filter((p) => p.tab === activeTab),
    [activeTab],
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
    const firstPage = DOC_PAGES.find((p) => p.tab === tab);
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

  const handleCopyBaseUrl = async () => {
    await copyText(API_BASE_URL, `Base URL disalin: ${API_BASE_URL}`);
    setCopiedBaseUrl(true);
    window.setTimeout(() => setCopiedBaseUrl(false), 1800);
  };

  const handleCopyEndpoint = async (path: string) => {
    await copyText(path, `Endpoint disalin: ${path}`);
    setCopiedPath(path);
    window.setTimeout(() => setCopiedPath(null), 1600);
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

        {/* Right Controls: Base URL Pill + Slash Search */}
        <div className="flex flex-wrap items-center gap-2.5 lg:py-2.5">
          <button
            type="button"
            onClick={() => void handleCopyBaseUrl()}
            title="Klik untuk menyalin Base URL API"
            className={`hidden cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition sm:inline-flex ${
              isDark
                ? "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                : "border-slate-200/90 bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <span className={muted}>Base:</span>
            <span className="font-semibold">/api/v1</span>
            {copiedBaseUrl ? (
              <Check className="h-3 w-3 text-emerald-500" />
            ) : (
              <Copy className={`h-3 w-3 ${muted}`} />
            )}
          </button>

          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className={`pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 ${muted}`}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari dokumentasi..."
              aria-label="Cari dokumentasi"
              className={`w-full rounded-lg border py-1.5 pr-8 pl-8 text-xs transition outline-none ${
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
                        className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${
                          active
                            ? isDark
                              ? "bg-white/10 font-semibold text-white"
                              : "bg-slate-100 font-semibold text-slate-950"
                            : muted
                        }`}
                      >
                        {page.title}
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
      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[245px_minmax(0,1fr)_215px]">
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
                            <span className="truncate">{page.title}</span>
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
          <div className="mx-auto max-w-[740px]">
            {/* Top Breadcrumb + Copy Page Button */}
            <div className="flex items-center justify-between gap-4">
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

              <button
                type="button"
                onClick={() => void handleCopyMarkdown()}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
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
                    <span>Salin Halaman</span>
                  </>
                )}
              </button>
            </div>

            {/* Clean OpenAI Title & Lead */}
            <h1 className="mt-3 font-[family-name:var(--font-bricolage)] text-2xl font-bold tracking-tight sm:text-[30px]">
              {currentPage.title}
            </h1>
            <p className={`mt-2 text-[15px] leading-relaxed ${muted}`}>
              {currentPage.subtitle}
            </p>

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

                  {/* OpenAI Clean Click-to-Copy Endpoint List */}
                  {section.endpoints && section.endpoints.length > 0 && (
                    <div
                      className={`divide-y rounded-xl border ${hairline} ${
                        isDark ? "divide-white/[0.07]" : "divide-slate-200/75"
                      }`}
                    >
                      {section.endpoints.map((ep, idx) => {
                        const isPathCopied = copiedPath === ep.path;
                        return (
                          <div
                            key={`${ep.method}-${ep.path}-${idx}`}
                            className="px-4 py-3.5"
                          >
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide ${METHOD_PILL[ep.method]}`}
                              >
                                {ep.method}
                              </span>

                              <button
                                type="button"
                                onClick={() => void handleCopyEndpoint(ep.path)}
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

                              <span
                                className={`ml-auto font-mono text-[11px] ${muted}`}
                              >
                                {ep.auth}
                              </span>
                            </div>

                            <p
                              className={`mt-1.5 text-[13px] leading-relaxed ${
                                isDark ? "text-slate-400" : "text-slate-600"
                              }`}
                            >
                              {ep.description}
                            </p>
                          </div>
                        );
                      })}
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
    </div>
  );
}
