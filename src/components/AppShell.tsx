"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  Compass,
  Flame,
  Gamepad2,
  Globe,
  GraduationCap,
  Home,
  Moon,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  User,
} from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { SUPPORTED_LANGUAGES } from "@/data/wordquestData";
import { NATIVE_LANGUAGES, UI_STRINGS } from "@/lib/i18n";
import { UILanguage } from "@/types/wordquest";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, setTheme, setUILanguage, setActiveLanguage } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const [searchQuery, setSearchQuery] = useState("");
  const isRtl =
    NATIVE_LANGUAGES.find((n) => n.code === user.uiLanguage)?.rtl ?? false;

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

  if (pathname?.startsWith("/onboarding")) {
    return <div className="min-h-screen">{children}</div>;
  }

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push("/learn?tab=notebook");
      setSearchQuery("");
    }
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen flex flex-col md:flex-row bg-[var(--bg-primary)] text-[var(--text-primary)]"
    >
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-[var(--border-color)] bg-[var(--bg-card)]/95 backdrop-blur-xl px-4 py-5 z-30">
        <Link href="/" className="flex items-center gap-3 px-2 mb-7 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-teal-400 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            W
          </div>
          <div>
            <div className="font-extrabold text-lg tracking-tight leading-none">
              WordQuest
            </div>
            <div className="text-[11px] text-indigo-500 dark:text-teal-400 font-semibold mt-1">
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
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  active
                    ? "bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-teal-500/15 text-indigo-600 dark:text-teal-300 border border-indigo-500/30 shadow-sm"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-5 mt-5 border-t border-[var(--border-color)] space-y-1">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t.managementSection}
            </div>
            <Link
              href="/onboarding"
              className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/onboarding"
                  ? "bg-[var(--bg-muted)] text-teal-400"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              }`}
            >
              <Compass className="w-4 h-4 text-teal-400" />
              <span>{t.onboardingWizard}</span>
            </Link>
            <Link
              href="/teacher"
              className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/teacher"
                  ? "bg-[var(--bg-muted)] text-purple-400"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              }`}
            >
              <GraduationCap className="w-4 h-4 text-purple-400" />
              <span>{t.teacherPanel}</span>
            </Link>
            <Link
              href="/admin"
              className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                pathname === "/admin"
                  ? "bg-[var(--bg-muted)] text-blue-400"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              }`}
            >
              <Shield className="w-4 h-4 text-blue-400" />
              <span>{t.adminPanel}</span>
            </Link>
          </div>
        </nav>

        {/* Pedagojik Mod Göstergesi (bottom-10 clearance from Next.js dev badge) */}
        <div className="mt-auto mb-8 rounded-2xl bg-[var(--bg-muted)] p-3.5 border border-[var(--border-color)]">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              {user.pedagogicalMode === "child"
                ? t.childMode
                : user.pedagogicalMode === "teen"
                ? t.teenMode
                : t.adultMode}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-teal-300 text-[10px]">
              {user.ageGroup}
            </span>
          </div>
          {user.parentalControlsEnabled && (
            <p className="text-[11px] text-emerald-500 mt-1.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> {t.parentalActive}
            </p>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-24 md:pb-8">
        {/* Top Bar with Search, Target Language, Stats, App Language & Theme */}
        <header className="sticky top-0 z-20 backdrop-blur-xl bg-[var(--bg-card)]/85 border-b border-[var(--border-color)] px-4 md:px-8 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
              <Link
                href="/"
                className="md:hidden font-extrabold text-base flex items-center gap-2"
              >
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-teal-400 text-white flex items-center justify-center text-sm">
                  W
                </span>
              </Link>

              <form
                onSubmit={handleGlobalSearch}
                className="hidden sm:flex items-center gap-2 flex-1 max-w-xs px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] focus-within:border-indigo-400"
              >
                <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="bg-transparent text-xs w-full focus:outline-none"
                />
              </form>

              <select
                aria-label={t.targetLangLabel}
                value={user.activeLanguageCode}
                onChange={(e) => setActiveLanguage(e.target.value)}
                className="rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.code.toUpperCase()} · {user.uiLanguage === "tr" ? lang.nameTr : lang.nameEn}
                  </option>
                ))}
              </select>
              <span className="hidden lg:inline-flex text-[11px] px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-semibold">
                {activeLang.nativeName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                title={`${t.streak} (${t.shieldLabel}: ${user.streakFreezeCount})`}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-500/15 border border-orange-500/25 text-orange-500 text-xs font-bold"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{user.streakDays}</span>
              </div>

              <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/25 text-purple-600 dark:text-purple-300 text-xs font-bold">
                <span>⚡ {user.totalXP}</span>
              </div>

              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-300 text-xs font-bold">
                <span>🪙 {user.totalCoins}</span>
              </div>

              {/* Independent App / Native Language Selector */}
              <div className="flex items-center gap-1.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] px-2.5 py-1.5">
                <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <select
                  aria-label={t.nativeLangLabel}
                  title={t.nativeLangLabel}
                  value={user.uiLanguage}
                  onChange={(e) => setUILanguage(e.target.value as UILanguage)}
                  className="bg-transparent text-xs font-bold focus:outline-none"
                >
                  {NATIVE_LANGUAGES.map((nl) => (
                    <option key={nl.code} value={nl.code} className="text-black">
                      {nl.shortCode} · {nl.label}
                    </option>
                  ))}
                </select>
              </div>

              <Link
                href="/profile"
                className="hidden sm:flex p-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-indigo-400 transition-colors"
                aria-label="Profile"
              >
                <Bell className="w-4 h-4 text-[var(--text-secondary)]" />
              </Link>

              <button
                type="button"
                onClick={() =>
                  setTheme(user.theme === "dark" ? "light" : "dark")
                }
                className="p-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-indigo-400 transition-colors"
                aria-label="Theme"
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

      {/* Mobile Bottom 5-Tab Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-card)]/95 backdrop-blur-xl border-t border-[var(--border-color)] flex justify-around py-2 px-1">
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
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold ${
                active
                  ? "text-indigo-500 dark:text-teal-300"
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
