"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAdmin } from "@/lib/admin-context";

export type AdminSelectTone =
  | "neutral"
  | "info"
  | "warning"
  | "success"
  | "danger"
  | "accent";

export interface AdminSelectOption {
  value: string;
  label: string;
  hint?: string;
  tone?: AdminSelectTone;
}

const TONE_DOT: Record<AdminSelectTone, string> = {
  neutral: "bg-slate-400",
  info: "bg-sky-500",
  warning: "bg-amber-500",
  success: "bg-emerald-500",
  danger: "bg-rose-500",
  accent: "bg-[#f58d42]",
};

const TONE_TRIGGER_RING: Record<AdminSelectTone, string> = {
  neutral: "",
  info: "border-sky-300/70 bg-sky-50/70 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200",
  warning:
    "border-amber-300/70 bg-amber-50/80 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
  success:
    "border-emerald-300/70 bg-emerald-50/80 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
  danger:
    "border-rose-300/70 bg-rose-50/80 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200",
  accent:
    "border-orange-300/70 bg-orange-50/80 text-orange-900 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-200",
};

interface MenuCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "bottom" | "top";
}

export default function AdminSelect({
  value,
  options,
  onChange,
  placeholder = "Pilih opsi...",
  ariaLabel,
  size = "md",
  pill = false,
  searchable = false,
  align = "left",
  className = "",
  disabled = false,
}: {
  value: string;
  options: AdminSelectOption[];
  onChange: (nextValue: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  size?: "sm" | "md";
  pill?: boolean;
  searchable?: boolean;
  align?: "left" | "right";
  className?: string;
  disabled?: boolean;
}) {
  const { isDark } = useAdmin();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const selected = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.hint && o.hint.toLowerCase().includes(q)),
    );
  }, [options, query]);

  const computeCoords = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const minMenuWidth = Math.max(rect.width, 224);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const estimatedHeight = Math.min(
      (searchable ? 46 : 0) + Math.min(options.length, 6) * 42 + 16,
      290,
    );
    const placement =
      spaceBelow < Math.min(estimatedHeight, 180) && spaceAbove > spaceBelow
        ? "top"
        : "bottom";

    const maxHeight = Math.max(
      140,
      Math.min(260, placement === "bottom" ? spaceBelow - 8 : spaceAbove - 8),
    );

    let left = align === "right" ? rect.right - minMenuWidth : rect.left;
    left = Math.max(12, Math.min(left, window.innerWidth - minMenuWidth - 12));

    const top =
      placement === "bottom" ? rect.bottom + 6 : Math.max(12, rect.top - 6);

    setCoords({
      top,
      left,
      width: minMenuWidth,
      maxHeight,
      placement,
    });
  }, [align, options.length, searchable]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      const inTrigger = triggerRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inTrigger && !inMenu) {
        setOpen(false);
        setQuery("");
      }
    };
    const handleReposition = (e: Event) => {
      if (e.target instanceof Node && menuRef.current?.contains(e.target)) {
        return;
      }
      computeCoords();
    };

    document.addEventListener("pointerdown", handleOutside);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, computeCoords]);

  useEffect(() => {
    if (open && searchable) {
      const id = window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [open, searchable]);

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      computeCoords();
      const idx = options.findIndex((o) => o.value === value);
      setActiveIndex(idx >= 0 ? idx : 0);
      setOpen(true);
    } else {
      setOpen(false);
      setQuery("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      toggleOpen();
      return;
    }
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setQuery("");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredOptions.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filteredOptions.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredOptions.length > 0) {
        setActiveIndex(
          (prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length,
        );
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredOptions[activeIndex];
      if (target) {
        onChange(target.value);
        setOpen(false);
        setQuery("");
      }
    }
  };

  const selectedTone = selected?.tone;
  const baseTriggerColors = selectedTone
    ? TONE_TRIGGER_RING[selectedTone]
    : isDark
      ? "border-white/12 bg-white/[0.04] text-white hover:border-white/25 hover:bg-white/[0.08]"
      : "border-slate-200/90 bg-slate-50/90 text-[#111315] hover:border-slate-300 hover:bg-white";

  const radiusClass = pill ? "rounded-full" : "rounded-2xl";
  const sizeClass =
    size === "sm" ? "h-8.5 px-3 text-xs" : "min-h-10 px-3.5 py-2 text-xs";

  const menuNode =
    open && coords && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform:
                coords.placement === "top" ? "translateY(-100%)" : undefined,
              zIndex: 90,
            }}
            className={`marhas-combobox-panel overflow-hidden rounded-2xl border p-1.5 shadow-[0_20px_48px_rgba(15,23,42,0.20)] backdrop-blur-md ${
              isDark
                ? "border-white/15 bg-[#1c2028]/98 text-white"
                : "border-slate-200/95 bg-white/98 text-[#111315]"
            }`}
          >
            {searchable && (
              <div className="mb-1.5 px-1 pt-0.5">
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Cari pilihan..."
                  className={`h-8 w-full rounded-xl border px-2.5 text-xs outline-none ${
                    isDark
                      ? "border-white/12 bg-white/[0.06] text-white placeholder:text-slate-400 focus:border-[#d8f664]"
                      : "border-slate-200 bg-slate-50 text-[#111315] placeholder:text-slate-400 focus:border-[#0f6e47]"
                  }`}
                />
              </div>
            )}

            <ul
              id={listboxId}
              role="listbox"
              style={{ maxHeight: coords.maxHeight }}
              className="marhas-combobox-scroll space-y-0.5 overflow-y-auto"
            >
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-2 text-center text-[11px] text-slate-400">
                  Tidak ada opsi yang cocok.
                </li>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  const isHighlighted = idx === activeIndex;
                  return (
                    <li
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs transition ${
                        isSelected
                          ? isDark
                            ? "bg-[#d8f664] font-bold text-[#111315]"
                            : "bg-[#111315] font-bold text-white"
                          : isHighlighted
                            ? isDark
                              ? "bg-white/10 text-white"
                              : "bg-slate-100 text-[#111315]"
                            : isDark
                              ? "text-slate-200 hover:bg-white/[0.07]"
                              : "text-slate-700 hover:bg-slate-100/80"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {opt.tone && (
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              isSelected && !isDark
                                ? `ring-2 ring-white/40 ${TONE_DOT[opt.tone]}`
                                : TONE_DOT[opt.tone]
                            }`}
                          />
                        )}
                        <div className="min-w-0">
                          <span className="block truncate">{opt.label}</span>
                          {opt.hint && (
                            <span
                              className={`block truncate text-[10px] ${
                                isSelected
                                  ? isDark
                                    ? "text-[#111315]/75"
                                    : "text-white/75"
                                  : "text-slate-400"
                              }`}
                            >
                              {opt.hint}
                            </span>
                          )}
                        </div>
                      </div>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </li>
                  );
                })
              )}
            </ul>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-label={ariaLabel || placeholder}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={`flex w-full cursor-pointer items-center justify-between gap-2.5 border font-semibold transition-all duration-150 outline-none focus:ring-2 focus:ring-[#0f6e47]/25 disabled:cursor-not-allowed disabled:opacity-55 ${radiusClass} ${sizeClass} ${baseTriggerColors}`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {selected?.tone && (
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${TONE_DOT[selected.tone]}`}
            />
          )}
          <span className="truncate">
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-65 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {menuNode}
    </div>
  );
}
