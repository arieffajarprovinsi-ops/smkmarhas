"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, FileCode, RotateCcw, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

type TokenType = "kw" | "str" | "num" | "comment" | "type" | "fn" | "var" | "dim";

export interface CodeToken {
  text: string;
  type?: TokenType;
}

export type TypingAnimationMode = "lineByLine" | "typewriter" | "slideIn";

const TOKEN_COLORS_DARK: Record<TokenType, string> = {
  kw: "#c678dd",
  str: "#98c379",
  num: "#d19a66",
  comment: "#5c6370",
  type: "#e5c07b",
  fn: "#61afef",
  var: "#abb2bf",
  dim: "#636d83",
};

const TOKEN_COLORS_LIGHT: Record<TokenType, string> = {
  kw: "#7c3aed",
  str: "#0369a1",
  num: "#b45309",
  comment: "#94a3b8",
  type: "#0284c7",
  fn: "#1d4ed8",
  var: "#1e293b",
  dim: "#64748b",
};

function parseCodeToTokens(codeStr: string): CodeToken[][] {
  const lines = codeStr.split("\n");
  const keywords = new Set([
    "export",
    "async",
    "function",
    "const",
    "let",
    "await",
    "return",
    "import",
    "from",
    "if",
    "else",
    "try",
    "catch",
    "class",
    "interface",
    "type",
    "private",
    "readonly",
  ]);

  return lines.map((line) => {
    if (!line.trim()) return [{ text: "", type: "dim" }];
    const tokens: CodeToken[] = [];
    const regex =
      /(".*?"|'.*?'|`.*?`|\/\/.*?$|\b\d+\b|\b[a-zA-Z_]\w*(?=\()|\b[a-zA-Z_]\w*\b|[{}()\[\];,.:]|[^a-zA-Z0-9\s{}()\[\];,.:]+|\s+)/g;

    let match: RegExpExecArray | null;
    while ((match = regex.exec(line)) !== null) {
      const text = match[0];
      if (!text) continue;

      if (text.startsWith("//")) {
        tokens.push({ text, type: "comment" });
      } else if (
        text.startsWith('"') ||
        text.startsWith("'") ||
        text.startsWith("`")
      ) {
        tokens.push({ text, type: "str" });
      } else if (/^\d+$/.test(text)) {
        tokens.push({ text, type: "num" });
      } else if (keywords.has(text)) {
        tokens.push({ text, type: "kw" });
      } else if (/^[A-Z][a-zA-Z0-9_]*$/.test(text)) {
        tokens.push({ text, type: "type" });
      } else if (
        line.substring(match.index + text.length).trim().startsWith("(")
      ) {
        tokens.push({ text, type: "fn" });
      } else if (/[{}()\[\];,.:]/.test(text)) {
        tokens.push({ text, type: "dim" });
      } else {
        tokens.push({ text, type: "var" });
      }
    }
    return tokens.length > 0 ? tokens : [{ text: line, type: "var" }];
  });
}

const STUDENT_CODE_SAMPLES = [
  {
    id: "simbengkel",
    filename: "servis-order.service.ts",
    language: "NestJS + Prisma",
    code: `// Karya Tim XII PPLG - Modul Antrean Servis Real-Time
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ServisOrderService {
  constructor(private readonly prisma: PrismaService) {}

  async createBooking(vehiclePlate: string, serviceCode: string) {
    const queueNumber = await this.prisma.servisQueue.count();
    return this.prisma.servisQueue.create({
      data: {
        ticketCode: \`SRV-\${queueNumber + 101}\`,
        vehiclePlate,
        serviceCode,
        status: "MENUNGGU_MEKANIK",
      },
    });
  }
}`,
  },
  {
    id: "ekantin",
    filename: "useCartCheckout.ts",
    language: "Next.js + TypeScript",
    code: `// Karya Kelas XI PPLG - Checkout Kasir QRIS E-Kantin
export async function submitKantinOrder(nisn: string, items: CartItem[]) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const res = await fetch("/api/v1/kantin/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nisn, items, subtotal }),
  });

  if (!res.ok) throw new Error("Gagal membuat kode pembayaran QRIS");
  return res.json();
}`,
  },
];

export interface AiCodeBlockProps {
  isDark?: boolean;
  className?: string;
}

export function AiCodeBlock({ isDark = false, className }: AiCodeBlockProps) {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [mode, setMode] = useState<TypingAnimationMode>("lineByLine");
  const activeSample = STUDENT_CODE_SAMPLES[sampleIdx];

  const parsedLines = useMemo(
    () => parseCodeToTokens(activeSample.code),
    [activeSample.code],
  );

  const totalChars = useMemo(
    () =>
      parsedLines.reduce(
        (acc, line) =>
          acc + line.reduce((lAcc, tok) => lAcc + tok.text.length, 0) + 1,
        0,
      ),
    [parsedLines],
  );

  const isCharMode = mode === "typewriter";
  const [visibleLines, setVisibleLines] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleReplay = useCallback(() => {
    setVisibleLines(0);
    setVisibleChars(0);
  }, []);

  useEffect(() => {
    if (isCharMode) {
      if (visibleChars >= totalChars) return;
      const timer = setTimeout(() => {
        setVisibleChars((prev) => prev + 3);
      }, 16);
      return () => clearTimeout(timer);
    } else {
      if (visibleLines >= parsedLines.length) return;
      const timer = setTimeout(() => {
        setVisibleLines((prev) => prev + 1);
      }, 130);
      return () => clearTimeout(timer);
    }
  }, [isCharMode, visibleChars, totalChars, visibleLines, parsedLines.length]);

  const displayedLines = useMemo(() => {
    if (isCharMode) {
      let budget = visibleChars;
      const result: CodeToken[][] = [];
      for (const line of parsedLines) {
        if (budget <= 0) break;
        const sliced: CodeToken[] = [];
        for (const tok of line) {
          if (budget <= 0) break;
          if (tok.text.length <= budget) {
            sliced.push(tok);
            budget -= tok.text.length;
          } else {
            sliced.push({ text: tok.text.slice(0, budget), type: tok.type });
            budget = 0;
            break;
          }
        }
        budget -= 1;
        result.push(sliced);
      }
      return result;
    }
    return parsedLines.slice(0, visibleLines);
  }, [isCharMode, parsedLines, visibleChars, visibleLines]);

  const isDone = isCharMode
    ? visibleChars >= totalChars
    : visibleLines >= parsedLines.length;

  const palette = isDark ? TOKEN_COLORS_DARK : TOKEN_COLORS_LIGHT;

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeSample.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className={cn("mx-auto w-full max-w-3xl space-y-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {STUDENT_CODE_SAMPLES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSampleIdx(idx);
                setVisibleLines(0);
                setVisibleChars(0);
              }}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition",
                sampleIdx === idx
                  ? "bg-[#007cc3] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
              )}
            >
              {s.filename}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              ["lineByLine", "Per Baris"],
              ["typewriter", "Ketik Cepat"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setMode(val);
                setVisibleLines(0);
                setVisibleChars(0);
              }}
              className={cn(
                "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition",
                mode === val
                  ? "bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950"
                  : "text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/95 shadow-lg dark:border-slate-800 dark:bg-[#0d1117]">
        <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-100/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex min-w-0 items-center gap-2">
            <FileCode className="h-4 w-4 shrink-0 text-[#007cc3]" />
            <span className="truncate font-mono text-xs font-bold text-slate-800 dark:text-slate-100">
              {activeSample.filename}
            </span>
            <span className="rounded-md bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#007cc3] dark:text-sky-300">
              {activeSample.language}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Terminal className="h-3 w-3 text-[#007cc3]" />
              {!isDone ? "Menulis kode..." : "PPLG Code Engine"}
            </span>

            <button
              type="button"
              onClick={handleReplay}
              title="Putar ulang animasi"
              className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#007cc3]" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto p-4 font-mono text-xs leading-relaxed sm:text-[13px]">
          {displayedLines.map((lineTokens, i) => {
            const isCurrent = i === displayedLines.length - 1 && !isDone;
            return (
              <motion.div
                key={`${activeSample.id}-${i}`}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.14 }}
                className="flex items-baseline rounded px-1.5 py-0.5 hover:bg-slate-200/40 dark:hover:bg-slate-800/40"
              >
                <span className="w-7 shrink-0 pr-3 text-right text-[11px] text-slate-400 select-none dark:text-slate-600">
                  {i + 1}
                </span>
                <span className="flex-1 whitespace-pre">
                  {lineTokens.map((tok, j) => (
                    <span
                      key={j}
                      style={{ color: palette[tok.type ?? "var"] }}
                    >
                      {tok.text}
                    </span>
                  ))}
                  {isCurrent && (
                    <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse rounded-xs bg-[#007cc3]" />
                  )}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AiCodeBlock;
