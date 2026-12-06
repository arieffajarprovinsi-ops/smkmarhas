"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Check,
  Code2,
  Database,
  FolderKanban,
  MoreHorizontal,
  PanelLeft,
  PanelLeftClose,
  Pencil,
  Pin,
  Search,
  Send,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StudyChat {
  id: string;
  title: string;
  pinned?: boolean;
  prompt: string;
  answer: string;
}

const INITIAL_CHATS: StudyChat[] = [
  {
    id: "c1",
    title: "Optimasi Query Prisma & Indeks MySQL",
    pinned: true,
    prompt:
      "Bagaimana cara mempercepat query daftar pelamar BKK di NestJS dan MySQL?",
    answer:
      "Tambahkan composite index @@index([status, createdAt]) pada schema Prisma dan batasi kolom dengan select agar response di bawah 15ms.",
  },
  {
    id: "c2",
    title: "Arsitektur Auth JWT Cookie HttpOnly",
    pinned: true,
    prompt: "Kenapa refresh token sebaiknya disimpan di HttpOnly cookie?",
    answer:
      "HttpOnly cookie mencegah akses JavaScript saat terjadi XSS, sementara access token berumur pendek disimpan di memori aplikasi.",
  },
  {
    id: "c3",
    title: "Persiapan UKK Paket Web Kasir",
    prompt: "Fitur wajib apa saja untuk aplikasi UKK Kasir Kelas XII PPLG?",
    answer:
      "Autentikasi multi-role (Admin & Petugas), CRUD stok barang, transaksi keranjang otomatis, laporan harian, dan cetak struk transaksi.",
  },
  {
    id: "c4",
    title: "State Management React & Custom Hook",
    prompt: "Kapan memakai useMemo dibanding state biasa di React?",
    answer:
      "Gunakan useMemo untuk hasil filter atau kalkulasi turunan dari props/state agar tidak terjadi render berulang yang tidak perlu.",
  },
];

export function AiSidebarDemo({ className }: { className?: string }) {
  const [chats, setChats] = useState<StudyChat[]>(INITIAL_CHATS);
  const [activeId, setActiveId] = useState<string>("c1");
  const [collapsed, setCollapsed] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [draftMsg, setDraftMsg] = useState("");

  const activeChat = chats.find((c) => c.id === activeId) ?? chats[0];
  const filtered = chats.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase()),
  );

  const handleNewChat = () => {
    const newId = `c-${Date.now()}`;
    const next: StudyChat = {
      id: newId,
      title: `Diskusi Proyek PPLG #${chats.length + 1}`,
      prompt: "Bantu rancang struktur tabel database perpustakaan digital sekolah.",
      answer:
        "Gunakan 4 tabel inti: members, books, borrowings, dan fines dengan relasi foreign key terindeks serta status peminjaman enum.",
    };
    setChats((prev) => [next, ...prev]);
    setActiveId(newId);
  };

  const handleSendQuick = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draftMsg.trim();
    if (!text) return;
    const newId = `c-${Date.now()}`;
    setChats((prev) => [
      {
        id: newId,
        title: text.slice(0, 34),
        prompt: text,
        answer:
          "Permintaan diterima di asisten belajar PPLG! Gunakan arsitektur modular TypeScript, validasi DTO di sisi server, dan komponen terisolasi agar aplikasi mudah diuji.",
      },
      ...prev,
    ]);
    setActiveId(newId);
    setDraftMsg("");
  };

  return (
    <div
      className={cn(
        "flex h-[450px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950",
        className,
      )}
    >
      {/* Collapsible Student AI Sidebar */}
      <aside
        className={cn(
          "flex h-full shrink-0 flex-col justify-between border-r border-slate-200 bg-slate-50/90 py-3 transition-all duration-200 select-none dark:border-slate-800 dark:bg-slate-900/90",
          collapsed ? "w-14 items-center px-1.5" : "w-44 px-2.5 sm:w-52",
        )}
      >
        {collapsed ? (
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Buka Sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNewChat}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#007cc3] text-white shadow-xs hover:bg-[#0066a3]"
              title="Diskusi Baru"
            >
              <SquarePen className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#007cc3] text-white">
                  <Bot className="h-4 w-4" />
                </span>
                <span>EduAI PPLG</span>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setSearching((s) => !s)}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
                  title="Cari Riwayat"
                >
                  <Search className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
                  title="Tutup Sidebar"
                >
                  <PanelLeftClose className="h-4 w-4" />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {searching && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="relative flex items-center">
                    <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Cari topik koding..."
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white pr-7 pl-8 text-xs text-slate-800 focus:border-[#007cc3] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="absolute right-2 cursor-pointer text-slate-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleNewChat}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-[#007cc3]/50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <span className="flex items-center gap-2">
                <SquarePen className="h-3.5 w-3.5 text-[#007cc3]" />
                Diskusi Kode Baru
              </span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-slate-800">
                Baru
              </span>
            </button>

            <div className="grid grid-cols-3 gap-1 pt-1 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
              <div className="flex items-center justify-center gap-1 rounded-lg bg-slate-200/60 py-1.5 dark:bg-slate-800/70">
                <Code2 className="h-3 w-3 text-[#007cc3]" />
                <span>Kode</span>
              </div>
              <div className="flex items-center justify-center gap-1 rounded-lg bg-slate-200/60 py-1.5 dark:bg-slate-800/70">
                <Database className="h-3 w-3 text-[#007cc3]" />
                <span>SQL</span>
              </div>
              <div className="flex items-center justify-center gap-1 rounded-lg bg-slate-200/60 py-1.5 dark:bg-slate-800/70">
                <FolderKanban className="h-3 w-3 text-[#007cc3]" />
                <span>UKK</span>
              </div>
            </div>

            <div className="mt-1 min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
              <p className="px-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Riwayat Belajar
              </p>
              {filtered.map((item) => {
                const isActive = activeChat?.id === item.id;
                const isEditing = editingId === item.id;

                if (isEditing) {
                  return (
                    <div key={item.id} className="flex items-center gap-1 px-1">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && editingTitle.trim()) {
                            setChats((prev) =>
                              prev.map((c) =>
                                c.id === item.id
                                  ? { ...c, title: editingTitle.trim() }
                                  : c,
                              ),
                            );
                            setEditingId(null);
                          }
                        }}
                        className="h-7 flex-1 rounded border border-[#007cc3] bg-white px-2 text-xs text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (editingTitle.trim()) {
                            setChats((prev) =>
                              prev.map((c) =>
                                c.id === item.id
                                  ? { ...c, title: editingTitle.trim() }
                                  : c,
                              ),
                            );
                          }
                          setEditingId(null);
                        }}
                        className="cursor-pointer p-1 text-[#007cc3]"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={item.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition group-hover:pr-7",
                        isActive
                          ? "bg-[#007cc3]/12 font-bold text-[#007cc3] dark:bg-sky-500/20 dark:text-sky-300"
                          : "text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70",
                      )}
                    >
                      <span className="truncate">{item.title}</span>
                      {item.pinned && (
                        <Pin className="h-3 w-3 shrink-0 rotate-45 text-amber-500" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuId(menuId === item.id ? null : item.id);
                      }}
                      className="absolute top-1/2 right-1 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:text-slate-800 dark:hover:text-white"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>

                    {menuId === item.id && (
                      <div
                        onMouseLeave={() => setMenuId(null)}
                        className="absolute top-8 right-1 z-30 w-36 rounded-xl border border-slate-200 bg-white py-1 text-xs shadow-xl dark:border-slate-700 dark:bg-slate-900"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setChats((prev) =>
                              prev.map((c) =>
                                c.id === item.id
                                  ? { ...c, pinned: !c.pinned }
                                  : c,
                              ),
                            );
                            setMenuId(null);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Pin className="h-3 w-3" />
                          <span>{item.pinned ? "Lepas Pin" : "Sematkan"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingTitle(item.title);
                            setMenuId(null);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Ubah Judul</span>
                        </button>
                        {chats.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextList = chats.filter(
                                (c) => c.id !== item.id,
                              );
                              setChats(nextList);
                              if (activeId === item.id && nextList[0]) {
                                setActiveId(nextList[0].id);
                              }
                              setMenuId(null);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2.5 border-t border-slate-200/80 pt-2.5 dark:border-slate-800">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0b2340] text-[11px] font-bold text-white dark:bg-sky-500 dark:text-slate-950">
            XII
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                Siswa PPLG Marhas
              </p>
              <p className="truncate text-[10px] text-slate-500">
                Lab Software Engineering
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Interactive Preview Conversation Pane */}
      <div className="flex min-w-0 flex-1 flex-col justify-between bg-white p-4 sm:p-6 dark:bg-slate-950">
        {activeChat && (
          <div className="space-y-4 overflow-y-auto">
            <div className="border-b border-slate-100 pb-3 dark:border-slate-800/80">
              <span className="text-[10px] font-bold tracking-wider text-[#007cc3] uppercase">
                Ruang Diskusi Proyek Siswa
              </span>
              <h4 className="font-display mt-0.5 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                {activeChat.title}
              </h4>
            </div>

            <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-xs bg-[#007cc3] px-4 py-3 text-xs leading-relaxed text-white shadow-xs sm:text-sm">
              {activeChat.prompt}
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-[#007cc3] dark:text-sky-300">
                <Bot className="h-4 w-4" />
              </div>
              <div className="max-w-[88%] rounded-2xl rounded-tl-xs border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                {activeChat.answer}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSendQuick} className="mt-4 flex gap-2 pt-2">
          <input
            type="text"
            value={draftMsg}
            onChange={(e) => setDraftMsg(e.target.value)}
            placeholder="Coba ketik pertanyaan seputar pemrograman..."
            className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-900 focus:border-[#007cc3] focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0b2340] px-4 text-xs font-semibold text-white transition hover:bg-[#163a66] dark:bg-[#007cc3]"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default AiSidebarDemo;
