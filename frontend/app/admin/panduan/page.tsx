"use client";

import {
  BookOpen,
  Briefcase,
  Check,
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
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/lib/admin-context";
import {
  DOC_PAGES,
  DOC_TABS,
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

const METHOD_BADGE: Record<DocEndpointRow["method"], string> = {
  GET: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
  POST: "bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300",
  PATCH: "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300",
  PUT: "bg-violet-500/15 text-violet-700 border-violet-500/30 dark:text-violet-300",
  DELETE: "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300",
};

export default function AdminDocsReferencePage() {
  const { isDark, showToast } = useAdmin();

  const [activeTab, setActiveTab] = useState<DocTabId>("guide");
  const [selectedPageId, setSelectedPageId] = useState<string>(DOC_PAGES[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSectionId, setActiveSectionId] = useState<string>(
    DOC_PAGES[0].sections[0]?.id || "",
  );
  const [copiedPage, setCopiedPage] = useState(false);
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);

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
    const firstPage = DOC_PAGES.find((p) => p.tab === tab);
    if (firstPage) {
      setSelectedPageId(firstPage.id);
      setActiveSectionId(firstPage.sections[0]?.id || "");
    }
  };

  const handleSelectPage = (page: DocPageItem) => {
    setSelectedPageId(page.id);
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
      { rootMargin: "-15% 0px -65% 0px", threshold: 0.05 },
    );

    for (const id of ids) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [currentPage]);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(formatDocPageAsMarkdown(currentPage));
      setCopiedPage(true);
      showToast(`Halaman "${currentPage.title}" disalin dalam format Markdown.`);
      window.setTimeout(() => setCopiedPage(false), 2000);
    } catch {
      showToast("Gagal menyalin teks ke clipboard.", "error");
    }
  };

  const handleCopyCodeBlock = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeKey(key);
      showToast("Cuplikan kode disalin ke clipboard.");
      window.setTimeout(() => setCopiedCodeKey(null), 1800);
    } catch {
      showToast("Gagal menyalin cuplikan kode.", "error");
    }
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const shellSurface = isDark
    ? "bg-[#11141a] border-white/10 text-slate-100"
    : "bg-white border-slate-200/90 text-slate-900";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const borderLine = isDark ? "border-white/10" : "border-slate-200/80";

  return (
    <div
      id="docs-article-top"
      className={`overflow-hidden rounded-[26px] border shadow-sm ${shellSurface}`}
    >
      {/* Top Documentation Bar (Tabs + Global Doc Search) */}
      <div
        className={`flex flex-col gap-3 border-b px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between ${borderLine} ${
          isDark ? "bg-[#0d1015]" : "bg-[#f8faf8]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <div
            className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 sm:inline-flex ${
              isDark
                ? "border-white/10 bg-white/5 text-slate-200"
                : "border-slate-200 bg-white text-slate-800"
            }`}
          >
            <Image
              src="/images/logo-marhas.webp"
              alt="Logo SMK Marhas"
              width={18}
              height={18}
              className="h-4.5 w-4.5 rounded-full object-contain"
            />
            <span className="text-[11px] font-bold tracking-tight">
              Docs &amp; API
            </span>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {DOC_TABS.map((t) => {
              const isActive = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTab(t.id)}
                  className={`relative cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition ${
                    isActive
                      ? isDark
                        ? "bg-[#d8f664] text-[#0f1713]"
                        : "bg-[#111315] text-white shadow-sm"
                      : isDark
                        ? "text-slate-400 hover:bg-white/5 hover:text-white"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className={`pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 ${mutedText}`}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari panduan, role, atau endpoint..."
            aria-label="Cari dokumentasi"
            className={`w-full rounded-xl border py-2 pr-3 pl-9 text-xs transition outline-none ${
              isDark
                ? "border-white/12 bg-[#161a22] text-slate-100 placeholder:text-slate-500 focus:border-[#d8f664]/60"
                : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#0f6e47]"
            }`}
          />
        </div>
      </div>

      {/* 3-Column Documentation Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_225px]">
        {/* Column 1: Left Grouped Navigation */}
        <aside
          className={`border-b p-4 lg:border-r lg:border-b-0 ${borderLine} ${
            isDark ? "bg-[#0f1318]" : "bg-[#fbfcfa]"
          }`}
        >
          {groupedPages.length === 0 ? (
            <p className={`py-6 text-center text-xs ${mutedText}`}>
              Topik tidak ditemukan untuk &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="space-y-5">
              {groupedPages.map(([groupName, groupPages]) => (
                <div key={groupName}>
                  <p
                    className={`mb-2 px-2.5 text-[10px] font-bold tracking-[0.12em] uppercase ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    {groupName}
                  </p>
                  <div className="space-y-1">
                    {groupPages.map((page) => {
                      const active = currentPage.id === page.id;
                      return (
                        <button
                          key={page.id}
                          type="button"
                          onClick={() => handleSelectPage(page)}
                          className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                            active
                              ? isDark
                                ? "bg-[#d8f664]/15 text-[#d8f664]"
                                : "bg-[#0f6e47]/10 text-[#0f6e47]"
                              : isDark
                                ? "text-slate-300 hover:bg-white/5 hover:text-white"
                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          {renderPageIcon(
                            page.iconName,
                            `h-3.5 w-3.5 shrink-0 ${
                              active
                                ? isDark
                                  ? "text-[#d8f664]"
                                  : "text-[#0f6e47]"
                                : mutedText
                            }`,
                          )}
                          <span className="truncate">{page.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Column 2: Center Main Documentation Content */}
        <article className="min-w-0 px-5 py-7 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span
                  className={`text-[11px] font-bold tracking-wider uppercase ${
                    isDark ? "text-[#d8f664]" : "text-[#0f6e47]"
                  }`}
                >
                  {currentPage.eyebrow}
                </span>
                <h1 className="mt-1 font-[family-name:var(--font-bricolage)] text-2xl font-bold tracking-tight sm:text-3xl">
                  {currentPage.title}
                </h1>
                <p className={`mt-1.5 text-sm leading-relaxed ${mutedText}`}>
                  {currentPage.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyMarkdown()}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  isDark
                    ? "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {copiedPage ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedPage ? "Tersalin" : "Salin Halaman"}</span>
              </button>
            </div>

            <div
              className={`mt-6 rounded-2xl border p-4 text-sm leading-relaxed ${
                isDark
                  ? "border-white/10 bg-white/[0.03] text-slate-300"
                  : "border-slate-200/80 bg-[#f8faf8] text-slate-700"
              }`}
            >
              {currentPage.intro}
            </div>

            {/* Sections */}
            <div className="mt-8 space-y-10">
              {currentPage.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 space-y-4"
                >
                  <h2 className="font-[family-name:var(--font-bricolage)] text-lg font-bold tracking-tight sm:text-xl">
                    {section.title}
                  </h2>

                  {section.paragraphs?.map((para, idx) => (
                    <p
                      key={idx}
                      className={`text-sm leading-relaxed ${
                        isDark ? "text-slate-300" : "text-slate-700"
                      }`}
                    >
                      {para}
                    </p>
                  ))}

                  {section.steps && section.steps.length > 0 && (
                    <ol className="space-y-2.5">
                      {section.steps.map((step, idx) => (
                        <li
                          key={idx}
                          className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs leading-relaxed sm:text-sm ${
                            isDark
                              ? "border-white/10 bg-white/[0.02] text-slate-300"
                              : "border-slate-200/80 bg-white text-slate-700"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                              isDark
                                ? "bg-[#d8f664] text-[#0f1713]"
                                : "bg-[#111315] text-white"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {section.table && (
                    <div
                      className={`overflow-x-auto rounded-2xl border ${borderLine}`}
                    >
                      <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                        <thead>
                          <tr
                            className={`border-b ${borderLine} ${
                              isDark ? "bg-white/[0.04]" : "bg-slate-50"
                            }`}
                          >
                            {section.table.headers.map((header) => (
                              <th
                                key={header}
                                className="px-4 py-3 font-bold tracking-wide uppercase"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rowIdx) => (
                            <tr
                              key={rowIdx}
                              className={`border-b last:border-b-0 ${borderLine}`}
                            >
                              {row.map((cell, cellIdx) => (
                                <td
                                  key={cellIdx}
                                  className={`px-4 py-3 leading-relaxed ${
                                    cellIdx === 0
                                      ? "font-semibold"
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

                  {section.endpoints && section.endpoints.length > 0 && (
                    <div
                      className={`divide-y rounded-2xl border ${borderLine} ${
                        isDark ? "divide-white/10" : "divide-slate-200/80"
                      }`}
                    >
                      {section.endpoints.map((ep, idx) => (
                        <div
                          key={`${ep.method}-${ep.path}-${idx}`}
                          className="space-y-1.5 p-4"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${METHOD_BADGE[ep.method]}`}
                            >
                              {ep.method}
                            </span>
                            <code
                              className={`font-mono text-xs font-semibold ${
                                isDark ? "text-slate-100" : "text-slate-900"
                              }`}
                            >
                              {ep.path}
                            </code>
                            <span
                              className={`ml-auto rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                isDark
                                  ? "bg-white/10 text-slate-300"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {ep.auth}
                            </span>
                          </div>
                          <p className={`text-xs leading-relaxed ${mutedText}`}>
                            {ep.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {section.codeBlocks?.map((cb, idx) => {
                    const cbKey = `${section.id}-code-${idx}`;
                    const isCodeCopied = copiedCodeKey === cbKey;
                    return (
                      <div
                        key={cbKey}
                        className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b0f14] text-slate-100"
                      >
                        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] font-semibold text-slate-400">
                          <span>{cb.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono uppercase text-slate-500">
                              {cb.language}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopyCodeBlock(cbKey, cb.code)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                            >
                              {isCodeCopied ? (
                                <Check className="h-3 w-3 text-[#d8f664]" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{isCodeCopied ? "Disalin" : "Salin"}</span>
                            </button>
                          </div>
                        </div>
                        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                          <code>{cb.code}</code>
                        </pre>
                      </div>
                    );
                  })}

                  {section.callouts?.map((c, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-xs leading-relaxed ${
                        c.tone === "info"
                          ? isDark
                            ? "border-sky-500/30 bg-sky-500/10 text-sky-200"
                            : "border-sky-200 bg-sky-50 text-sky-900"
                          : isDark
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                            : "border-emerald-200 bg-emerald-50 text-emerald-900"
                      }`}
                    >
                      {c.tone === "info" ? (
                        <Info className="mt-0.5 h-4 w-4 shrink-0" />
                      ) : (
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                      )}
                      <span>{c.text}</span>
                    </div>
                  ))}
                </section>
              ))}
            </div>

            {/* Prev / Next Navigation Footer */}
            <div
              className={`mt-10 grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-2 ${borderLine}`}
            >
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => handleSelectPage(prevPage)}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    isDark
                      ? "border-white/10 bg-white/[0.02] hover:bg-white/[0.06]"
                      : "border-slate-200 bg-slate-50/70 hover:bg-slate-100"
                  }`}
                >
                  <ChevronLeft className="h-4 w-4 shrink-0" />
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase ${mutedText}`}>
                      Sebelumnya
                    </p>
                    <p className="truncate text-xs font-bold">{prevPage.title}</p>
                  </div>
                </button>
              ) : (
                <div />
              )}

              {nextPage ? (
                <button
                  type="button"
                  onClick={() => handleSelectPage(nextPage)}
                  className={`flex cursor-pointer items-center justify-end gap-3 rounded-2xl border p-4 text-right transition ${
                    isDark
                      ? "border-white/10 bg-white/[0.02] hover:bg-white/[0.06]"
                      : "border-slate-200 bg-slate-50/70 hover:bg-slate-100"
                  }`}
                >
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase ${mutedText}`}>
                      Berikutnya
                    </p>
                    <p className="truncate text-xs font-bold">{nextPage.title}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              ) : (
                <div />
              )}
            </div>
          </div>
        </article>

        {/* Column 3: Right Sticky On-This-Page TOC */}
        <aside
          className={`hidden border-l p-5 xl:block ${borderLine} ${
            isDark ? "bg-[#0f1318]" : "bg-[#fbfcfa]"
          }`}
        >
          <div className="sticky top-6 space-y-3">
            <p
              className={`text-[11px] font-bold tracking-wider uppercase ${
                isDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Di halaman ini
            </p>
            <nav className="space-y-1.5">
              {currentPage.sections.map((section) => {
                const isActive = activeSectionId === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className={`block w-full cursor-pointer border-l-2 py-1 pl-3 text-left text-xs transition ${
                      isActive
                        ? isDark
                          ? "border-[#d8f664] font-bold text-[#d8f664]"
                          : "border-[#0f6e47] font-bold text-[#0f6e47]"
                        : isDark
                          ? "border-transparent text-slate-400 hover:border-white/25 hover:text-slate-200"
                          : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    {section.title}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
}
