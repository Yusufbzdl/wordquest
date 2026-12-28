"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  GraduationCap,
  Languages,
  Lock,
  MapPin,
  Plus,
  Sparkles,
  Trophy,
  Unlock,
  Volume2,
} from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import {
  ECOSYSTEM_20_MODULES,
  INITIAL_LEADERBOARD,
  LEARNING_ISLANDS,
  SUPPORTED_LANGUAGES,
} from "@/data/wordquestData";
import {
  buildDailySmartPlan,
  calculateGeneralCEFR,
  calculateWordCEFR,
  getVerifiedWordCount,
} from "@/lib/algorithms";
import {
  getLocalizedIsland,
  getLocalizedModule,
  getWordMeaningInNative,
  UI_STRINGS,
} from "@/lib/i18n";
import { speakText } from "@/lib/speech";

export default function HomePage() {
  const { user, allWords, activeLanguageProfile, setActiveLanguage } =
    useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const [revealWordOfDay, setRevealWordOfDay] = useState(false);
  const [showAllModules, setShowAllModules] = useState(false);
  const [selectedIslandId, setSelectedIslandId] = useState<string>("island_vocab");
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setNowMs(Date.now()));
    return () => cancelAnimationFrame(id);
  }, []);

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === user.activeLanguageCode) ??
    SUPPORTED_LANGUAGES[0];

  const verifiedWords = getVerifiedWordCount(user, user.activeLanguageCode);
  const wordCEFR = calculateWordCEFR(verifiedWords);
  const generalCEFR = calculateGeneralCEFR(
    verifiedWords,
    activeLanguageProfile.skills
  );

  const smartPlan = useMemo(
    () =>
      buildDailySmartPlan(
        allWords,
        user.wordProgress,
        user.activeLanguageCode,
        nowMs,
        generalCEFR.level
      ),
    [allWords, user.wordProgress, user.activeLanguageCode, nowMs, generalCEFR.level]
  );

  const wordOfDay = useMemo(() => {
    const langWords = allWords.filter(
      (w) => w.languageCode === user.activeLanguageCode
    );
    return langWords[0] ?? allWords[0];
  }, [allWords, user.activeLanguageCode]);

  const goalPct = Math.min(
    100,
    Math.round(
      (activeLanguageProfile.todayLearnedWords /
        Math.max(1, activeLanguageProfile.dailyGoalWords)) *
        100
    )
  );

  const remainingWords = Math.max(
    0,
    activeLanguageProfile.dailyGoalWords - activeLanguageProfile.todayLearnedWords
  );

  const skillAvg = Math.round(
    (activeLanguageProfile.skills.reading +
      activeLanguageProfile.skills.listening +
      activeLanguageProfile.skills.writing +
      activeLanguageProfile.skills.speaking +
      activeLanguageProfile.skills.grammar) /
      5
  );

  const selectedIsland =
    LEARNING_ISLANDS.find((i) => i.id === selectedIslandId) ??
    LEARNING_ISLANDS[0];

  const ringRadius = 36;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (generalCEFR.compositeScore / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      {!user.onboardingCompleted && (
        <div className="rounded-2xl bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-teal-500/15 border border-indigo-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-400" />
              {t.onboardingBannerTitle}
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t.onboardingBannerDesc}
            </p>
          </div>
          <Link
            href="/onboarding"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold shrink-0 text-center shadow-md"
          >
            {t.startWizard}
          </Link>
        </div>
      )}

      {/* Top Greeting + Streak */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">
            {t.hello}, {user.displayName}! 👋
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {remainingWords > 0 ? t.heroSubGoal : t.heroSubDone}
          </p>
        </div>
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl wq-card">
          <div className="w-9 h-9 rounded-xl bg-orange-500/15 flex items-center justify-center text-orange-500">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] font-semibold">
              {t.streak}
            </div>
            <div className="font-black text-base">
              {user.streakDays} {t.streakDaysLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Reference-inspired Hero Row: Gradient Daily Goal Card + Circular Progress Ring */}
      <section className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-600 p-6 text-white shadow-xl shadow-indigo-500/20 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold mb-2">
                {activeLang.code.toUpperCase()} ·{" "}
                {user.uiLanguage === "tr" ? activeLang.nameTr : activeLang.nameEn}
              </span>
              <h2 className="text-xl md:text-2xl font-extrabold">
                {t.dailyGoal}: {activeLanguageProfile.dailyGoalWords} {t.totalWordsLabel}
              </h2>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black">
                {activeLanguageProfile.todayLearnedWords}/
                {activeLanguageProfile.dailyGoalWords}
              </div>
              <div className="text-xs text-indigo-100">
                %{goalPct} {t.completedPct}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 h-3 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-300 to-emerald-300 rounded-full transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <Link
              href="/learn?tab=cards"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-xs shadow-md hover:bg-indigo-50 transition-colors shrink-0"
            >
              {t.startStudying} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Circular Progress Ring Card */}
        <div className="wq-card rounded-3xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              {t.yourProgress}
            </div>
            <div className="text-2xl font-black">
              {wordCEFR} / {generalCEFR.level}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              {t.totalWordsLabel}: <strong>{verifiedWords}</strong>
            </div>
            <div className="text-xs text-teal-500 font-bold">
              {t.currentLevel}: {generalCEFR.level}
            </div>
          </div>

          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r={ringRadius}
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-[var(--bg-muted)]"
              />
              <circle
                cx="44"
                cy="44"
                r={ringRadius}
                stroke="url(#wqRingGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
              <defs>
                <linearGradient id="wqRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute text-base font-black">
              %{generalCEFR.compositeScore}
            </span>
          </div>
        </div>
      </section>

      {/* Main 2-Column Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Continue Learning (Multi-Language Cards) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">{t.continueLearning}</h2>
              <Link
                href="/profile"
                className="text-xs font-bold text-indigo-500 dark:text-teal-400 hover:underline"
              >
                {t.seeAll}
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {user.languages.slice(0, 2).map((lp) => {
                const info = SUPPORTED_LANGUAGES.find(
                  (s) => s.code === lp.languageCode
                );
                const active = lp.languageCode === user.activeLanguageCode;
                return (
                  <button
                    key={lp.languageCode}
                    type="button"
                    onClick={() => setActiveLanguage(lp.languageCode)}
                    className={`wq-card p-4 rounded-2xl text-left transition-all ${
                      active
                        ? "ring-2 ring-indigo-500 border-indigo-500"
                        : "hover:border-indigo-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-500 dark:text-indigo-300 text-[11px] font-black">
                        {lp.languageCode.toUpperCase()}
                      </span>
                      <span className="text-[11px] font-bold text-teal-500">
                        {lp.xp} XP
                      </span>
                    </div>
                    <div className="font-bold text-sm mt-2.5">
                      {user.uiLanguage === "tr" ? info?.nameTr : info?.nameEn}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {lp.todayLearnedWords}/{lp.dailyGoalWords} {t.dailyGoal}
                    </div>
                  </button>
                );
              })}

              <Link
                href="/onboarding"
                className="p-4 rounded-2xl border-2 border-dashed border-[var(--border-color)] hover:border-indigo-400 flex flex-col items-center justify-center text-center gap-1.5 text-[var(--text-secondary)] hover:text-indigo-500 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span className="text-xs font-bold">{t.addLanguage}</span>
              </Link>
            </div>
          </section>

          {/* Quick Access */}
          <section className="space-y-3">
            <h2 className="font-bold text-base">{t.quickAccess}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link
                href="/learn?tab=cards"
                className="wq-card p-4 rounded-2xl hover:-translate-y-0.5 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-500 flex items-center justify-center mb-2.5">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="font-bold text-xs">{t.learnWords}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {t.learnWordsSub}
                </div>
              </Link>

              <Link
                href="/learn?tab=exams"
                className="wq-card p-4 rounded-2xl hover:-translate-y-0.5 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center mb-2.5">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="font-bold text-xs">{t.examCenter}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {t.examCenterSub}
                </div>
              </Link>

              <Link
                href="/games"
                className="wq-card p-4 rounded-2xl hover:-translate-y-0.5 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center mb-2.5">
                  <Gamepad2 className="w-5 h-5" />
                </div>
                <div className="font-bold text-xs">{t.playGames}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {t.playGamesSub}
                </div>
              </Link>

              <Link
                href="/learn?tab=ai"
                className="wq-card p-4 rounded-2xl hover:-translate-y-0.5 transition-all"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center mb-2.5">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="font-bold text-xs">{t.tabAI}</div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  7/24 AI
                </div>
              </Link>
            </div>
          </section>

          {/* Smart Recommendation Engine (100% localized) */}
          <section className="wq-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                {t.smartPlanTitle}
              </h2>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-500 dark:text-purple-300 font-bold">
                {t.personalPlanBadge}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <Link
                href="/learn?tab=cards"
                className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 transition-all"
              >
                <div className="font-bold text-[11px] text-teal-500">
                  {t.stepLabel} 1 · {smartPlan.dueReviews.length}/15
                </div>
                <div className="font-bold text-sm mt-1">{t.step1Title}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {t.step1Sub}
                </div>
              </Link>
              <Link
                href="/learn?tab=cards"
                className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-blue-400 transition-all"
              >
                <div className="font-bold text-[11px] text-blue-500">
                  {t.stepLabel} 2 · {smartPlan.newWords.length}/10
                </div>
                <div className="font-bold text-sm mt-1">{t.step2Title}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {t.step2Sub}
                </div>
              </Link>
              <Link
                href="/learn?tab=paragraph"
                className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-purple-400 transition-all"
              >
                <div className="font-bold text-[11px] text-purple-500">
                  {t.stepLabel} 3
                </div>
                <div className="font-bold text-sm mt-1">{t.step3Title}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {t.step3Sub}
                </div>
              </Link>
              <Link
                href="/learn?tab=listening"
                className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-amber-400 transition-all"
              >
                <div className="font-bold text-[11px] text-amber-500">
                  {t.stepLabel} 4
                </div>
                <div className="font-bold text-sm mt-1">{t.step4Title}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {t.step4Sub}
                </div>
              </Link>
            </div>
          </section>
        </div>

        {/* Right Sidebar Column: Word of the Day + Your Rankings */}
        <div className="space-y-6">
          {wordOfDay && (
            <section className="rounded-3xl bg-gradient-to-br from-[#131d47] via-[#1c1a4e] to-[#2c1654] border border-indigo-500/30 p-6 text-white flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center justify-between text-xs text-teal-300 font-bold">
                  <span>{t.wordOfTheDay}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10">
                    {wordOfDay.cefr}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-2xl font-black">{wordOfDay.word}</div>
                    <div className="text-xs text-slate-300 mt-0.5">
                      {wordOfDay.ipa}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(wordOfDay.word, wordOfDay.languageCode)
                    }
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                    aria-label="Listen"
                  >
                    <Volume2 className="w-5 h-5 text-teal-300" />
                  </button>
                </div>
                <p className="text-xs text-slate-300 mt-3 italic leading-relaxed">
                  &ldquo;{wordOfDay.exampleSentence}&rdquo;
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-white/15 flex items-center justify-between">
                <div className="text-sm font-bold">
                  {revealWordOfDay
                    ? getWordMeaningInNative(wordOfDay, user.uiLanguage)
                    : "••••••••"}
                </div>
                <button
                  type="button"
                  onClick={() => setRevealWordOfDay((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold"
                >
                  {revealWordOfDay ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  {revealWordOfDay ? t.hideMeaning : t.revealMeaning}
                </button>
              </div>
            </section>
          )}

          {/* Your Rankings Mini Widget */}
          <section className="wq-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                {t.yourRankings}
              </h3>
              <Link
                href="/compete"
                className="text-xs font-bold text-indigo-500 dark:text-teal-400 hover:underline"
              >
                {t.seeAll}
              </Link>
            </div>
            <div className="space-y-2">
              {INITIAL_LEADERBOARD.slice(0, 3).map((entry, idx) => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-xl bg-[var(--bg-muted)] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-black text-amber-400">#{idx + 1}</span>
                    <span>{entry.avatar}</span>
                    <span className="font-bold">{entry.username}</span>
                  </div>
                  <span className="font-bold text-indigo-500 dark:text-teal-400">
                    {entry.xp} XP
                  </span>
                </div>
              ))}
              <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-400/40 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-black">#4</span>
                  <span>{user.equippedAvatar}</span>
                  <span className="font-bold">{user.displayName}</span>
                </div>
                <span className="font-bold text-indigo-500 dark:text-teal-300">
                  {user.totalXP} XP
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 7-Island Interactive Language Growth Map */}
      <section className="wq-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-teal-400" />
              {t.islandMapTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {t.islandMapSub} ({verifiedWords} · %{skillAvg})
            </p>
          </div>
          <Link
            href="/learn"
            className="text-xs font-bold text-indigo-500 dark:text-teal-400 hover:underline"
          >
            {t.developSkill}
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {LEARNING_ISLANDS.map((island) => {
            const unlocked =
              verifiedWords >= island.requiredVerifiedWords &&
              skillAvg >= island.requiredSkillAvg;
            const selected = selectedIslandId === island.id;
            const loc = getLocalizedIsland(
              island.id,
              island.name,
              island.subtitle,
              island.badgeName,
              user.uiLanguage
            );
            return (
              <button
                key={island.id}
                type="button"
                onClick={() => setSelectedIslandId(island.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  selected
                    ? "ring-2 ring-indigo-500 border-indigo-500 bg-indigo-500/15"
                    : unlocked
                    ? "bg-[var(--bg-muted)] border-teal-500/30 hover:border-indigo-400"
                    : "bg-[var(--bg-muted)] border-[var(--border-color)] opacity-60"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  {unlocked ? (
                    <Unlock className="w-4 h-4 text-teal-400" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400" />
                  )}
                  <span className="text-[10px] font-bold text-indigo-500 dark:text-teal-400">
                    {loc.badge.split(" ")[0]}
                  </span>
                </div>
                <div className="font-bold text-xs leading-snug">{loc.name}</div>
              </button>
            );
          })}
        </div>

        {(() => {
          const selLoc = getLocalizedIsland(
            selectedIsland.id,
            selectedIsland.name,
            selectedIsland.subtitle,
            selectedIsland.badgeName,
            user.uiLanguage
          );
          return (
            <div className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-indigo-500 dark:text-teal-400">
                  {selLoc.badge} · {selectedIsland.requiredVerifiedWords} / %{selectedIsland.requiredSkillAvg}
                </div>
                <div className="font-bold text-sm mt-1">{selLoc.name}</div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {selLoc.subtitle}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedIsland.tasks.map((tk) => (
                  <Link
                    key={tk.id}
                    href="/learn"
                    className="px-3 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-semibold hover:border-indigo-400"
                  >
                    +{tk.xp} XP →
                  </Link>
                ))}
              </div>
            </div>
          );
        })()}
      </section>

      {/* Collapsible 20 Ecosystem Modules */}
      <section className="wq-card rounded-3xl p-5">
        <button
          type="button"
          onClick={() => setShowAllModules((s) => !s)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base">{t.ecosystemTitle}</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {t.ecosystemDesc}
              </p>
            </div>
          </div>
          <span className="p-2 rounded-xl bg-[var(--bg-muted)]">
            {showAllModules ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {showAllModules && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-4 pt-4 border-t border-[var(--border-color)]">
            {ECOSYSTEM_20_MODULES.map((m) => {
              const loc = getLocalizedModule(
                m.id,
                m.title,
                m.desc,
                user.uiLanguage
              );
              return (
                <Link
                  key={m.id}
                  href={m.route}
                  className="p-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-indigo-400 transition-all"
                >
                  <div className="text-xs font-bold">
                    {m.id}. {loc.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-1 line-clamp-2">
                    {loc.desc}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
