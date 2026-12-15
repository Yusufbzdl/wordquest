"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  GraduationCap,
  MapPin,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import {
  ECOSYSTEM_20_MODULES,
  LEARNING_ISLANDS,
  SUPPORTED_LANGUAGES,
} from "@/data/wordquestData";
import {
  buildDailySmartPlan,
  calculateGeneralCEFR,
  calculateWordCEFR,
  getVerifiedWordCount,
} from "@/lib/algorithms";
import { UI_STRINGS } from "@/lib/i18n";
import { speakText } from "@/lib/speech";

export default function HomePage() {
  const { user, allWords, activeLanguageProfile } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage];
  const [revealWordOfDay, setRevealWordOfDay] = useState(false);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === user.activeLanguageCode) ??
    SUPPORTED_LANGUAGES[0];

  const smartPlan = useMemo(
    () =>
      buildDailySmartPlan(
        allWords,
        user.wordProgress,
        user.activeLanguageCode,
        nowMs
      ),
    [allWords, user.wordProgress, user.activeLanguageCode, nowMs]
  );

  const verifiedWords = getVerifiedWordCount(user, user.activeLanguageCode);
  const wordCEFR = calculateWordCEFR(verifiedWords);
  const generalCEFR = calculateGeneralCEFR(verifiedWords, activeLanguageProfile.skills);

  const wordOfDay = useMemo(() => {
    const langWords = allWords.filter((w) => w.languageCode === user.activeLanguageCode);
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

  return (
    <div className="space-y-6">
      {/* Onboarding Banner if not completed */}
      {!user.onboardingCompleted && (
        <div className="rounded-2xl bg-gradient-to-r from-teal-500/20 via-blue-500/20 to-purple-500/20 border border-teal-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm flex items-center gap-2">
              <Compass className="w-4 h-4 text-teal-400" />
              Başlangıç Seviye & Hedef Sihirbazı Tamamlanmadı
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Hedefini, yaş grubunu ve başlangıç kelime seviyeni belirleyerek kişisel planını oluştur.
            </p>
          </div>
          <Link
            href="/onboarding"
            className="px-4 py-2 rounded-xl bg-teal-500 text-white text-xs font-bold shrink-0 text-center"
          >
            Sihirbazı Başlat
          </Link>
        </div>
      )}

      {/* Greeting & Daily Goal Control Center (Bölüm 3) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-teal-500 dark:text-teal-300">
              {activeLang.flag} {activeLang.nameTr} · Çift Göstergeli Seviye: Kelime {wordCEFR} / Genel{" "}
              {generalCEFR.level}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-1">
              Merhaba, {user.displayName}!
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Bugün {activeLang.nameTr} öğrenmeye devam et.{" "}
              {remainingWords > 0
                ? `${remainingWords} kelime daha öğrenerek günlük hedefini tamamla.`
                : "Günlük hedefini başarıyla tamamladın!"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-orange-500/15 border border-orange-500/30 text-center">
              <div className="flex items-center justify-center gap-1 text-orange-500 font-bold text-lg">
                <Flame className="w-5 h-5" />
                {user.streakDays} Gün
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">{t.streak}</div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-purple-500/15 border border-purple-500/30 text-center">
              <div className="font-bold text-lg text-purple-400">
                {activeLanguageProfile.todayLearnedWords} / {activeLanguageProfile.dailyGoalWords}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">{t.dailyGoal}</div>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs font-medium mb-1.5">
            <span>Bugünün Görevi: +50 XP Bonus</span>
            <span>%{goalPct}</span>
          </div>
          <div className="w-full h-3 rounded-full bg-[var(--bg-muted)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-400 via-blue-500 to-purple-500 transition-all"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        {/* Hızlı Erişim (Bölüm 3) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-6">
          <Link
            href="/learn?tab=cards"
            className="p-3 rounded-2xl bg-[var(--bg-muted)] hover:border-teal-400 border border-transparent transition-all"
          >
            <BookOpen className="w-5 h-5 text-teal-400 mb-1.5" />
            <div className="font-semibold text-xs">{t.learnWords}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              {smartPlan.newWords.length} yeni kelime
            </div>
          </Link>
          <Link
            href="/learn?tab=quiz"
            className="p-3 rounded-2xl bg-[var(--bg-muted)] hover:border-blue-400 border border-transparent transition-all"
          >
            <Zap className="w-5 h-5 text-blue-400 mb-1.5" />
            <div className="font-semibold text-xs">{t.solveQuiz}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">6 farklı mod</div>
          </Link>
          <Link
            href="/games"
            className="p-3 rounded-2xl bg-[var(--bg-muted)] hover:border-purple-400 border border-transparent transition-all"
          >
            <Gamepad2 className="w-5 h-5 text-purple-400 mb-1.5" />
            <div className="font-semibold text-xs">{t.playGames}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">10 eğitsel oyun</div>
          </Link>
          <Link
            href="/learn?tab=exams"
            className="p-3 rounded-2xl bg-[var(--bg-muted)] hover:border-amber-400 border border-transparent transition-all"
          >
            <GraduationCap className="w-5 h-5 text-amber-400 mb-1.5" />
            <div className="font-semibold text-xs">{t.examCenter}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">YDS, TOEFL, ALES</div>
          </Link>
          <Link
            href="/learn?tab=cards"
            className="p-3 rounded-2xl bg-[var(--bg-muted)] hover:border-emerald-400 border border-transparent transition-all"
          >
            <div className="font-bold text-lg text-emerald-400 leading-none mb-1.5">
              {smartPlan.dueReviews.length}
            </div>
            <div className="font-semibold text-xs">{t.upcomingReviews}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">Akıllı SRS sırası</div>
          </Link>
          <Link
            href="/learn?tab=quiz"
            className="p-3 rounded-2xl bg-[var(--bg-muted)] hover:border-rose-400 border border-transparent transition-all"
          >
            <div className="font-bold text-lg text-rose-400 leading-none mb-1.5">
              {smartPlan.difficultWords.length}
            </div>
            <div className="font-semibold text-xs">{t.difficultWords}</div>
            <div className="text-[11px] text-[var(--text-secondary)]">Telafi odakları</div>
          </Link>
        </div>
      </section>

      {/* Akıllı Öneri Motoru + Günün Kelimesi */}
      <div className="grid lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              {t.smartPlanTitle}
            </h2>
            <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400 font-semibold">
              Bölüm 26.C Algoritması
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <Link
              href="/learn?tab=cards"
              className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 transition-all"
            >
              <div className="font-semibold">1. Unutulma Riski Yüksek Tekrar</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                {smartPlan.dueReviews.length} / 15 kelime tekrar bekliyor
              </div>
            </Link>
            <Link
              href="/learn?tab=cards"
              className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 transition-all"
            >
              <div className="font-semibold">2. Seviyeye Uygun Yeni Kelimeler</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                {smartPlan.newWords.length} / 10 yeni kelime hazır
              </div>
            </Link>
            <Link
              href="/learn?tab=paragraph"
              className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 transition-all"
            >
              <div className="font-semibold">3. Paragraf Okuma & Çeviri</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                100 puanlık rubrik ile anında geri bildirim
              </div>
            </Link>
            <Link
              href="/learn?tab=quiz"
              className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 transition-all"
            >
              <div className="font-semibold">4. 10 Soruluk Kontrol Quizi + Dinleme</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                Otomatik mini telafi dersi destekli
              </div>
            </Link>
          </div>
        </section>

        {/* Günün Kelimesi Widget Kartı */}
        {wordOfDay && (
          <section className="rounded-3xl bg-gradient-to-br from-blue-950/60 to-purple-950/60 dark:from-[#122046] dark:to-[#1d1642] border border-teal-500/30 p-6 text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-teal-300 font-semibold">
                <span>{t.wordOfTheDay}</span>
                <span>{wordOfDay.cefr}</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <div className="text-2xl font-extrabold">{wordOfDay.word}</div>
                  <div className="text-xs text-slate-300">{wordOfDay.ipa}</div>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(wordOfDay.word, wordOfDay.languageCode)}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20"
                  aria-label="Sesli Dinle"
                >
                  <Volume2 className="w-5 h-5 text-teal-300" />
                </button>
              </div>
              <p className="text-xs text-slate-300 mt-3 italic">
                &ldquo;{wordOfDay.exampleSentence}&rdquo;
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <div className="text-sm font-semibold">
                {revealWordOfDay ? wordOfDay.translationTr : "••••••••"}
              </div>
              <button
                type="button"
                onClick={() => setRevealWordOfDay((v) => !v)}
                className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                {revealWordOfDay ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {revealWordOfDay ? "Gizle" : "Anlamı Aç"}
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Etkileşimli Dil Gelişim Haritası (Bölüm 30) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-teal-400" />
              {t.islandMapTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Adalar dekoratif değildir; doğrulanmış kelime ve beceri ortalaman arttıkça açılır. (Mevcut: {verifiedWords} doğrulanmış kelime, %{skillAvg} beceri ort.)
            </p>
          </div>
          <Link
            href="/learn"
            className="text-xs font-semibold text-teal-400 hover:underline"
          >
            Beceri Geliştir →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LEARNING_ISLANDS.map((island) => {
            const unlocked =
              verifiedWords >= island.requiredVerifiedWords &&
              skillAvg >= island.requiredSkillAvg;
            return (
              <div
                key={island.id}
                className={`p-4 rounded-2xl border transition-all ${
                  unlocked
                    ? "bg-gradient-to-br from-teal-500/10 to-blue-500/10 border-teal-400/40"
                    : "bg-[var(--bg-muted)] border-[var(--border-color)] opacity-70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-400">
                    {unlocked ? "🔓 Açık" : "🔒 Kilitli"}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)]">
                    {island.badgeName}
                  </span>
                </div>
                <div className="font-bold text-sm mt-2">{island.name}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">
                  {island.subtitle}
                </div>
                {!unlocked && (
                  <div className="text-[11px] text-amber-400 mt-2">
                    Gereksinim: {island.requiredVerifiedWords} kelime · %{island.requiredSkillAvg} beceri
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Ekosistemi Güçlendiren 20 Ek Modül (Bölüm 22) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6">
        <h2 className="font-bold text-lg mb-4">
          Ekosistem Modülleri (20 Entegre Özellik)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {ECOSYSTEM_20_MODULES.map((m) => (
            <Link
              key={m.id}
              href={m.route}
              className="p-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400/60 transition-all"
            >
              <div className="text-xs font-bold">
                {m.id}. {m.title}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] mt-1 line-clamp-2">
                {m.desc}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
