"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Flame,
  Gamepad2,
  Home,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Trophy,
  User,
  GraduationCap,
} from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { SUPPORTED_LANGUAGES } from "@/data/wordquestData";
import { UI_STRINGS } from "@/lib/i18n";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, setTheme, setUILanguage, setActiveLanguage } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage];

  const navItems = [
    { href: "/", label: t.navHome, icon: Home },
    { href: "/learn", label: t.navLearn, icon: BookOpen },
    { href: "/games", label: t.navGames, icon: Gamepad2 },
    { href: "/compete", label: t.navCompete, icon: Trophy },
    { href: "/profile", label: t.navProfile, icon: User },
  ];

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === user.activeLanguageCode) ??
    SUPPORTED_LANGUAGES[0];

  const isOnboarding = pathname?.startsWith("/onboarding");
  if (isOnboarding) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-5 z-30">
        <Link href="/" className="flex items-center gap-3 px-2 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-400 via-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
            W
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight leading-none">
              WordQuest
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
              Learn. Play. Master.
            </div>
          </div>
        </Link>

        <nav className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium transition-all ${
                  active
                    ? "bg-gradient-to-r from-teal-500/20 to-purple-500/20 text-teal-600 dark:text-teal-300 border border-teal-500/30 shadow-sm"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[var(--border-color)] space-y-1.5">
            <Link
              href="/onboarding"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <Compass className="w-4 h-4 text-teal-400" />
              <span>Seviye & Hedef Sihirbazı</span>
            </Link>
            <Link
              href="/teacher"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <GraduationCap className="w-4 h-4 text-purple-400" />
              <span>{t.teacherPanel}</span>
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            >
              <Shield className="w-4 h-4 text-blue-400" />
              <span>{t.adminPanel}</span>
            </Link>
          </div>
        </nav>

        {/* Pedagojik Mod Göstergesi */}
        <div className="mt-auto rounded-xl bg-[var(--bg-muted)] p-3 border border-[var(--border-color)]">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              {user.pedagogicalMode === "child"
                ? "Çocuk Modu"
                : user.pedagogicalMode === "teen"
                ? "Genç Modu"
                : "Yetişkin Modu"}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-600 dark:text-teal-300">
              {user.ageGroup}
            </span>
          </div>
          {user.parentalControlsEnabled && (
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">
              Ebeveyn kontrolü ve güvenli içerik filtresi aktif.
            </p>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-20 md:pb-6">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-[var(--bg-card)]/90 border-b border-[var(--border-color)] px-4 md:px-8 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Link href="/" className="md:hidden font-bold text-base flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-400 to-purple-600 text-white flex items-center justify-center text-sm">
                  W
                </span>
                WordQuest
              </Link>
              <select
                aria-label="Öğrenilen Dil Seçimi"
                value={user.activeLanguageCode}
                onChange={(e) => setActiveLanguage(e.target.value)}
                className="rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-400"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.nameTr}
                  </option>
                ))}
              </select>
              <span className="hidden sm:inline-flex text-xs px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-300 font-medium">
                {activeLang.nativeName}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div
                title={t.streak}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-500/15 text-orange-500 text-xs sm:text-sm font-semibold"
              >
                <Flame className="w-4 h-4" />
                <span>{user.streakDays}</span>
              </div>

              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-300 text-xs sm:text-sm font-semibold">
                <span>⚡ {user.totalXP} XP</span>
              </div>

              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs sm:text-sm font-semibold">
                <span>🪙 {user.totalCoins}</span>
              </div>

              {/* Arayüz Dili Bağımsızlığı (Bölüm 25) */}
              <button
                type="button"
                onClick={() =>
                  setUILanguage(user.uiLanguage === "tr" ? "en" : "tr")
                }
                className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-bold hover:opacity-80"
                title="Arayüz Dili (Öğrenilen dilden bağımsız)"
              >
                {user.uiLanguage.toUpperCase()}
              </button>

              {/* Koyu / Açık Tema (Bölüm 25) */}
              <button
                type="button"
                onClick={() =>
                  setTheme(user.theme === "dark" ? "light" : "dark")
                }
                className="p-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:opacity-80"
                aria-label="Tema Değiştir"
              >
                {user.theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom 5-Tab Navigation (Bölüm 24) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-card)]/95 backdrop-blur-md border-t border-[var(--border-color)] flex justify-around py-2 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-medium ${
                active
                  ? "text-teal-500 dark:text-teal-300"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
