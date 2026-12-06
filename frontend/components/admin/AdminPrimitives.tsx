"use client";

import { ArrowUpRight, Plus, Search } from "lucide-react";
import { useAdmin } from "@/lib/admin-context";

export function useMinimalAdminTheme() {
  const { isDark } = useAdmin();

  const card = isDark
    ? "border-white/[0.07] bg-[#16191f] text-white"
    : "border-transparent bg-white text-[#111315] shadow-[0_10px_30px_rgba(17,19,21,0.04)]";

  const subtleCard = isDark
    ? "border-white/[0.07] bg-white/[0.03]"
    : "border-slate-200/60 bg-[#f4f5f3]";

  const input = `mt-1.5 w-full rounded-2xl border px-4 py-2.5 text-xs sm:text-sm outline-none transition ${
    isDark
      ? "border-white/12 bg-[#1c2028] text-white placeholder:text-slate-500 focus:border-[#d8f664]/60"
      : "border-slate-200/80 bg-[#f7f8f6] text-[#111315] placeholder:text-slate-400 focus:border-[#111315]/35 focus:bg-white"
  }`;

  const label = `block text-xs font-medium ${
    isDark ? "text-slate-300" : "text-slate-700"
  }`;

  const pillBtn = (active: boolean) =>
    `cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
      active
        ? isDark
          ? "bg-[#d8f664] text-[#111315] font-bold shadow-xs"
          : "bg-[#111315] text-white font-semibold shadow-xs"
        : isDark
          ? "text-slate-400 hover:text-white hover:bg-white/[0.06]"
          : "text-slate-500 hover:text-[#111315] hover:bg-[#f4f5f3]"
    }`;

  return { isDark, card, subtleCard, input, label, pillBtn };
}

export function MinimalPageHeader({
  title,
  description,
  countLabel,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  countLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { isDark } = useAdmin();

  return (
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-[family-name:var(--font-bricolage)] text-[26px] leading-none font-bold tracking-tight sm:text-[30px]">
            {title}
          </h1>
          {countLabel && (
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold tabular-nums ${
                isDark
                  ? "bg-white/[0.07] text-slate-300"
                  : "bg-[#e8f89c] text-[#111315]"
              }`}
            >
              {countLabel}
            </span>
          )}
        </div>
        <p
          className={`mt-2 text-sm ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          {description}
        </p>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="group inline-flex h-10 cursor-pointer items-center gap-3 self-start rounded-full bg-[#111315] pr-1.5 pl-4 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(17,19,21,0.12)] transition hover:bg-[#22262b] lg:self-auto"
        >
          <span className="inline-flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5 text-[#d8f664]" />
            {actionLabel}
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d8f664] text-[#111315] transition-transform group-hover:rotate-45">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </button>
      )}
    </div>
  );
}

export function MinimalSearchFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "Cari data...",
  tabs,
  activeTab,
  onTabChange,
  rightExtra,
}: {
  search?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  tabs?: Array<{ key: string; label: string }>;
  activeTab?: string;
  onTabChange?: (key: string) => void;
  rightExtra?: React.ReactNode;
}) {
  const { isDark, pillBtn } = useMinimalAdminTheme();

  return (
    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
      {tabs && onTabChange && (
        <div
          className={`inline-flex flex-wrap items-center gap-1 rounded-full p-1.5 shadow-[0_4px_18px_rgba(17,19,21,0.03)] ${
            isDark ? "bg-[#16191f]" : "bg-white"
          }`}
        >
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => onTabChange(t.key)}
              className={pillBtn(activeTab === t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {rightExtra}
        {onSearchChange !== undefined && (
          <div
            className={`flex h-10 w-full items-center gap-2 rounded-full px-4 shadow-[0_4px_18px_rgba(17,19,21,0.03)] md:w-72 ${
              isDark ? "bg-[#16191f]" : "bg-white"
            }`}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={search ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>
        )}
      </div>
    </div>
  );
}
