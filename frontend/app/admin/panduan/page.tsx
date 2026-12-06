"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  Code2,
  Compass,
  Copy,
  Database,
  Globe,
  HardDrive,
  Info,
  Lightbulb,
  ListTree,
  Lock,
  Newspaper,
  Search,
  Server,
  Terminal,
  Wrench,
} from "lucide-react";
import { useMemo, useState } from "react";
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
    case "newspaper":
      return <Newspaper className={className} />;
    case "harddrive":
      return <HardDrive className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "lock":
      return <Lock className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "server":
      return <Server className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "database":
      return <Database className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

const METHOD_BADGE: Record<DocEndpointRow["method"], string> = {
  GET: "bg-emerald-500/15 text-emerald-700 dark:text-[#d8f664] border-emerald-500/30",
  POST: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  PATCH: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  PUT: "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30",
  DELETE: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

export default function AdminPanduanPage() {
  const { isDark, showToast } = useAdmin();
  const [activeTab, setActiveTab] = useState<DocTabId>("guide");
  const [activePageId, setActivePageId] = useState<string>(DOC_PAGES[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSectionId, setActiveSectionId] = useState<string>("");
  const [copiedPage, setCopiedPage] = useState(false);
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);

  const tabPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOC_PAGES.filter((page) => {
      if (q) {
        const hay = [
          page.title,
          page.subtitle,
          page.intro,
          page.group,
          ...page.sections.flatMap((s) => [
            s.title,
            ...(s.paragraphs || []),
            ...(s.endpoints?.map((e) => `${e.method} ${e.path} ${e.description}`) || []),
          ]),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      }
      return page.tab === activeTab;
    });
  }, [activeTab, searchQuery]);

  const activePage = useMemo(() => {
    return (
      tabPages.find((p) => p.id === activePageId) ??
      tabPages[0] ??
      DOC_PAGES.find((p) => p.tab === activeTab) ??
      DOC_PAGES[0]
    );
  }, [tabPages, activePageId, activeTab]);

  const groupedSidebar = useMemo(() => {
    const map = new Map<string, DocPageItem[]>();
    for (const p of tabPages) {
      const existing = map.get(p.group) || [];
      existing.push(p);
      map.set(p.group, existing);
    }
    return Array.from(map.entries());
  }, [tabPages]);

  const currentTabIndex = useMemo(
    () => tabPages.findIndex((p) => p.id === activePage.id),
    [tabPages, activePage],
  );
  const prevPage = currentTabIndex > 0 ? tabPages[currentTabIndex - 1] : null;
  const nextPage =
    currentTabIndex >= 0 && currentTabIndex < tabPages.length - 1
      ? tabPages[currentTabIndex + 1]
      : null;

  const handleSelectTab = (nextTab: DocTabId) => {
    setActiveTab(nextTab);
    setSearchQuery("");
    const first = DOC_PAGES.find((p) => p.tab === nextTab);
    if (first) {
      setActivePageId(first.id);
      setActiveSectionId(first.sections[0]?.id || "");
    }
  };

  const handleSelectPage = (page: DocPageItem) => {
    if (page.tab !== activeTab && !searchQuery.trim()) {
      setActiveTab(page.tab);
    }
    setActivePageId(page.id);
    setActiveSectionId(page.sections[0]?.id || "");
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(formatDocPageAsMarkdown(activePage));
      setCopiedPage(true);
      showToast(`Halaman "${activePage.title}" disalin sebagai Markdown.`);
      window.setTimeout(() => setCopiedPage(false), 2000);
    } catch {
      showToast("Gagal menyalin dokumentasi.", "error");
    }
  };

  const handleCopyCode = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeKey(key);
      showToast("Perintah / contoh disalin ke clipboard.");
      window.setTimeout(() => setCopiedCodeKey(null), 1800);
    } catch {
      showToast("Gagal menyalin cuplikan kode.", "error");
    }
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const el = document.getElementById(`doc-sec-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const shellSurface = isDark
    ? "border-white/[0.08] bg-[#101318] text-slate-100"
    : "border-slate-200/80 bg-white text-[#111315] shadow-[0_12px_32px_rgba(17,19,21,0.04)]";

  const borderMuted = isDark ? "border-white/[0.08]" : "border-slate-200/80";

  return (
    <div className={`overflow-hidden rounded-[28px] border ${shellSurface}`}>
      {/* Top Documentation Bar (Tabs + Global Search matching Reference Design) */}
      <div
        className={`flex flex-col gap-3 border-b px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between ${borderMuted} ${
          isDark ? "bg-[#0d1014]" : "bg-[#fafbf9]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {DOC_TABS.map((t) => {
            const isSelected = !searchQuery.trim() && activeTab === t.id;
            const TabIcon =
              t.id === "api" ? Code2 : t.id === "tech" ? Terminal : BookOpen;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isSelected
                    ? isDark
                      ? "bg-[#1c231c] text-[#d8f664] ring-1 ring-[#d8f664]/35"
                      : "bg-[#111315] text-white shadow-xs"
                    : isDark
                      ? "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                      : "text-slate-600 hover:bg-slate-200/60 hover:text-[#111315]"
                }`}
              >
                <TabIcon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-full items-center gap-2 rounded-xl border px-3 lg:w-72 ${
              isDark
                ? "border-white/12 bg-white/[0.04] text-white"
                : "border-slate-200 bg-white text-[#111315]"
            }`}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari panduan, role, endpoint..."
              className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* 3-Column Documentation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Column 1: Left Category Navigation */}
        <aside
          className={`border-b p-4 lg:col-span-3 lg:border-r lg:border-b-0 ${borderMuted} ${
            isDark ? "bg-[#0e1116]" : "bg-[#fcfdfb]"
          }`}
        >
          {groupedSidebar.length === 0 ? (
            <p className="px-2 py-4 text-xs text-slate-400">
              Topik tidak ditemukan untuk kata kunci tersebut.
            </p>
          ) : (
            <div className="space-y-5">
              {groupedSidebar.map(([groupName, pages]) => (
                <div key={groupName}>
                  <p className="px-2.5 pb-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    {groupName}
                  </p>
                  <ul className="space-y-1">
                    {pages.map((p) => {
                      const isActive = activePage.id === p.id;
                      return (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectPage(p)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                              isActive
                                ? isDark
                                  ? "bg-[#1a2415] font-bold text-[#d8f664] ring-1 ring-[#d8f664]/30"
                                  : "bg-[#e8f89c]/75 font-bold text-[#111315]"
                                : isDark
                                  ? "font-medium text-slate-300 hover:bg-white/[0.05] hover:text-white"
                                  : "font-medium text-slate-600 hover:bg-slate-100 hover:text-[#111315]"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {renderPageIcon(
                                p.iconName,
                                `h-3.5 w-3.5 shrink-0 ${
                                  isActive
                                    ? isDark
                                      ? "text-[#d8f664]"
                                      : "text-[#0f6e47]"
                                    : "text-slate-400"
                                }`,
                              )}
                              <span className="truncate">{p.title}</span>
                            </span>
                            {isActive && (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Column 2: Main Article Content */}
        <article className="px-6 py-7 sm:px-9 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5 border-slate-200/70 dark:border-white/[0.08]">
            <div>
              <p
                className={`text-xs font-bold ${
                  isDark ? "text-[#d8f664]" : "text-[#0f6e47]"
                }`}
              >
                {activePage.eyebrow}
              </p>
              <h1 className="mt-1 font-[family-name:var(--font-bricolage)] text-2xl font-bold tracking-tight sm:text-3xl">
                {activePage.title}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {activePage.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                isDark
                  ? "border-white/12 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {copiedPage ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedPage ? "Disalin!" : "Salin halaman"}</span>
            </button>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {activePage.intro}
          </p>

          <div className="mt-7 space-y-8">
            {activePage.sections.map((section) => (
              <section
                key={section.id}
                id={`doc-sec-${section.id}`}
                className="scroll-mt-6 space-y-4"
              >
                <h2 className="font-[family-name:var(--font-bricolage)] text-lg font-bold tracking-tight">
                  {section.title}
                </h2>

                {section.paragraphs?.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {para}
                  </p>
                ))}

                {section.steps && (
                  <ol className="space-y-2.5">
                    {section.steps.map((step, i) => (
                      <li
                        key={i}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs leading-relaxed ${
                          isDark
                            ? "border-white/[0.08] bg-white/[0.02] text-slate-200"
                            : "border-slate-200/80 bg-slate-50/70 text-slate-700"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#111315] text-[10px] font-bold text-[#d8f664]">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {section.table && (
                  <div
                    className={`overflow-x-auto rounded-2xl border ${borderMuted}`}
                  >
                    <table className="w-full text-left text-xs">
                      <thead
                        className={`border-b ${borderMuted} ${
                          isDark
                            ? "bg-white/[0.03] text-slate-300"
                            : "bg-slate-50 text-slate-700"
                        }`}
                      >
                        <tr>
                          {section.table.headers.map((h) => (
                            <th key={h} className="px-4 py-3 font-bold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody
                        className={`divide-y ${
                          isDark ? "divide-white/[0.06]" : "divide-slate-100"
                        }`}
                      >
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top leading-relaxed ${
                                  cIdx === 0
                                    ? "font-mono font-bold whitespace-nowrap"
                                    : "text-slate-600 dark:text-slate-300"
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

                {section.endpoints && (
                  <div
                    className={`overflow-x-auto rounded-2xl border ${borderMuted}`}
                  >
                    <table className="w-full text-left text-xs">
                      <thead
                        className={`border-b ${borderMuted} ${
                          isDark
                            ? "bg-white/[0.03] text-slate-300"
                            : "bg-slate-50 text-slate-700"
                        }`}
                      >
                        <tr>
                          <th className="px-3.5 py-2.5 font-bold">Method</th>
                          <th className="px-3.5 py-2.5 font-bold">Endpoint</th>
                          <th className="px-3.5 py-2.5 font-bold">Auth</th>
                          <th className="px-3.5 py-2.5 font-bold">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody
                        className={`divide-y ${
                          isDark ? "divide-white/[0.06]" : "divide-slate-100"
                        }`}
                      >
                        {section.endpoints.map((ep, idx) => (
                          <tr key={idx}>
                            <td className="px-3.5 py-3 align-top">
                              <span
                                className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${METHOD_BADGE[ep.method]}`}
                              >
                                {ep.method}
                              </span>
                            </td>
                            <td className="px-3.5 py-3 align-top font-mono text-[11px] font-semibold">
                              {ep.path}
                            </td>
                            <td className="px-3.5 py-3 align-top whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
                              {ep.auth}
                            </td>
                            <td className="px-3.5 py-3 align-top leading-relaxed text-slate-600 dark:text-slate-300">
                              {ep.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.callouts?.map((c, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-xs leading-relaxed ${
                      c.tone === "info"
                        ? isDark
                          ? "border-sky-500/35 bg-sky-950/45 text-sky-100"
                          : "border-sky-200 bg-sky-50 text-sky-900"
                        : isDark
                          ? "border-emerald-500/35 bg-emerald-950/45 text-emerald-100"
                          : "border-emerald-200 bg-emerald-50 text-emerald-900"
                    }`}
                  >
                    {c.tone === "info" ? (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                    ) : (
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    )}
                    <p>{c.text}</p>
                  </div>
                ))}

                {section.codeBlocks?.map((cb, idx) => {
                  const copyId = `${section.id}-${idx}`;
                  const isCopied = copiedCodeKey === copyId;
                  return (
                    <div
                      key={copyId}
                      className={`overflow-hidden rounded-2xl border ${
                        isDark
                          ? "border-white/10 bg-[#0b0d11]"
                          : "border-slate-800 bg-[#111315] text-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px]">
                        <span className="font-semibold text-slate-300">
                          {cb.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyCode(copyId, cb.code)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-white/20"
                        >
                          {isCopied ? (
                            <Check className="h-3 w-3 text-[#d8f664]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {isCopied ? "Disalin" : "Salin"}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-slate-100">
                        <code>{cb.code}</code>
                      </pre>
                    </div>
                  );
                })}
              </section>
            ))}
          </div>

          {/* Prev / Next Topic Footer Navigation */}
          <div
            className={`mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6 ${borderMuted}`}
          >
            {prevPage ? (
              <button
                type="button"
                onClick={() => handleSelectPage(prevPage)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2.5 text-left text-xs transition ${
                  isDark
                    ? "border-white/10 hover:bg-white/[0.05]"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
                <div>
                  <span className="block text-[10px] text-slate-400">
                    Sebelumnya
                  </span>
                  <span className="font-bold">{prevPage.title}</span>
                </div>
              </button>
            ) : (
              <span />
            )}

            {nextPage && (
              <button
                type="button"
                onClick={() => handleSelectPage(nextPage)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2.5 text-right text-xs transition ${
                  isDark
                    ? "border-white/10 hover:bg-white/[0.05]"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div>
                  <span className="block text-[10px] text-slate-400">
                    Berikutnya
                  </span>
                  <span className="font-bold">{nextPage.title}</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            )}
          </div>
        </article>

        {/* Column 3: Right "Di Halaman Ini" Table of Contents */}
        <aside
          className={`hidden border-l p-6 lg:col-span-3 lg:block ${borderMuted}`}
        >
          <div className="sticky top-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-300">
              <ListTree className="h-3.5 w-3.5" />
              <span>Di halaman ini</span>
            </div>
            <ul className="space-y-2 border-l border-slate-200 pl-3.5 dark:border-white/10">
              {activePage.sections.map((sec, idx) => {
                const isSecActive =
                  activeSectionId === sec.id ||
                  (!activeSectionId && idx === 0);
                return (
                  <li key={sec.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className={`block cursor-pointer text-left text-xs leading-snug transition ${
                        isSecActive
                          ? isDark
                            ? "font-bold text-[#d8f664]"
                            : "font-bold text-[#0f6e47]"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      {sec.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
