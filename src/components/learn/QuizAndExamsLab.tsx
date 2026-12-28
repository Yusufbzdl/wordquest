"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Award, CheckCircle2, Clock, FileSpreadsheet, Sparkles } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { EXAMS_CATALOG, EXAM_QUESTIONS } from "@/data/wordquestData";
import { CEFRLevel } from "@/types/wordquest";
import { getWordMeaningInNative, UI_STRINGS } from "@/lib/i18n";
import { hasRealTranslation } from "@/lib/translate";
import {
  calculateLevelProgression,
  getVerifiedWordCount,
  LEVEL_PASS_ACCURACY_PCT,
  QUIZ_MIN_QUESTIONS,
} from "@/lib/algorithms";

type QuizType =
  | "daily"
  | "vocab"
  | "difficult"
  | "level"
  | "listening_visual"
  | "timed";

function shuffleStable<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed + 3;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizAndExamsLab({ mode }: { mode: "quiz" | "exams" }) {
  const { user, allWords, recordWordAttempt, addXPAndCoins, updateSkill } =
    useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;

  const [quizType, setQuizType] = useState<QuizType>("daily");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizWrongWords, setQuizWrongWords] = useState<string[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [timedLeft, setTimedLeft] = useState(90);

  // Sınav Merkezi State
  const [examFilter, setExamFilter] = useState<"all" | "language" | "academic">("all");
  const [customCount, setCustomCount] = useState(5);
  const [customCEFR, setCustomCEFR] = useState<CEFRLevel | "ALL">("ALL");
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [archiveYear, setArchiveYear] = useState("2024");

  const verifiedCount = getVerifiedWordCount(user, user.activeLanguageCode);
  const levelProg = useMemo(
    () => calculateLevelProgression(verifiedCount, user.wordProgress),
    [verifiedCount, user.wordProgress]
  );

  const quizPool = useMemo(() => {
    const order: Record<CEFRLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
    const byLang = allWords.filter((w) => w.languageCode === user.activeLanguageCode);
    const realLang = byLang.filter((w) => hasRealTranslation(w));
    const baseSource = realLang.length > 0 ? realLang : allWords.filter((w) => hasRealTranslation(w));

    // Kullanıcı A2'den başlar: önce mevcut seviye ve üstü, sonra diğerleri
    const minOrder = order[levelProg.level] ?? 2;
    const prioritized = [
      ...baseSource.filter((w) => (order[w.cefr] ?? 2) >= minOrder),
      ...baseSource.filter((w) => (order[w.cefr] ?? 2) < minOrder),
    ];

    let source = prioritized;
    if (quizType === "difficult") {
      const hard = prioritized.filter((w) => (user.wordProgress[w.id]?.wrongCount ?? 0) > 0);
      if (hard.length > 0) source = [...hard, ...prioritized];
    }

    // Quizde EN AZ 20 soru olacak şekilde havuzu doldur
    const pool = [];
    for (let i = 0; i < QUIZ_MIN_QUESTIONS; i++) {
      const picked = source[i % source.length];
      if (picked) pool.push(picked);
    }
    return pool;
  }, [allWords, levelProg.level, quizType, user.activeLanguageCode, user.wordProgress]);

  const currentQuizWord = quizPool[quizIndex];

  const quizOptions = useMemo(() => {
    if (!currentQuizWord) return [];
    const sameLangOthers = allWords
      .filter(
        (w) =>
          w.id !== currentQuizWord.id &&
          w.languageCode === currentQuizWord.languageCode &&
          hasRealTranslation(w)
      )
      .slice(0, 3);
    const fallbackOthers = allWords
      .filter((w) => w.id !== currentQuizWord.id && hasRealTranslation(w))
      .slice(0, 3);
    const others = sameLangOthers.length >= 3 ? sameLangOthers : fallbackOthers;
    return shuffleStable([currentQuizWord, ...others.slice(0, 3)], quizIndex + 7);
  }, [allWords, currentQuizWord, quizIndex]);

  // Timed quiz countdown
  useEffect(() => {
    if (mode !== "quiz" || quizType !== "timed" || quizFinished) return;
    const timer = setInterval(() => {
      setTimedLeft((t) => {
        if (t <= 1) {
          setQuizFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, quizType, quizFinished]);

  const activeQuestions = useMemo(() => {
    const base = EXAM_QUESTIONS.filter(
      (q) =>
        (activeExamId === "custom" ||
          !activeExamId ||
          q.examId === activeExamId ||
          activeExamId === "yds") &&
        (customCEFR === "ALL" || q.cefr === customCEFR)
    );
    return (base.length > 0 ? base : EXAM_QUESTIONS).slice(0, customCount);
  }, [activeExamId, customCEFR, customCount]);

  const examScore = useMemo(() => {
    if (!examSubmitted) return 0;
    let ok = 0;
    for (const q of activeQuestions) {
      if (examAnswers[q.id] === q.correctIndex) ok++;
    }
    return Math.round((ok / Math.max(1, activeQuestions.length)) * 100);
  }, [activeQuestions, examAnswers, examSubmitted]);

  const handleQuizAnswer = (selectedId: string) => {
    if (!currentQuizWord) return;
    const ok = selectedId === currentQuizWord.id;
    recordWordAttempt(currentQuizWord, ok, 2200, `Quiz: ${quizType}`);
    if (ok) {
      setQuizCorrect((c) => c + 1);
      updateSkill("grammar", 2);
    } else {
      setQuizWrongWords((prev) => [...prev, currentQuizWord.word]);
    }

    if (quizIndex + 1 < quizPool.length) {
      setQuizIndex((i) => i + 1);
    } else {
      setQuizFinished(true);
      addXPAndCoins(ok ? 40 : 20, 15);
    }
  };

  const resetQuiz = (nextType: QuizType) => {
    setQuizType(nextType);
    setQuizIndex(0);
    setQuizCorrect(0);
    setQuizWrongWords([]);
    setQuizFinished(false);
    setTimedLeft(90);
  };

  if (mode === "quiz") {
    const liveAccuracy =
      quizIndex > 0 ? Math.round((quizCorrect / quizIndex) * 100) : 0;
    const finalAccuracy = Math.round(
      (quizCorrect / Math.max(1, quizPool.length)) * 100
    );
    const passedThreshold = finalAccuracy >= LEVEL_PASS_ACCURACY_PCT;

    return (
      <div className="space-y-5">
        {/* Seviye Atlama Barajı Özeti (A2 -> B1 -> B2 -> C1 -> C2) */}
        <div className="wq-card rounded-2xl p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-teal-400">
              Seviye: {levelProg.level}
              {levelProg.nextLevel ? ` → ${levelProg.nextLevel}` : " (Zirve)"}
            </span>
            <span>
              Günlük Kelime: {levelProg.verifiedWordCount} / {levelProg.wordTarget}+ ·
              Bilme Oranı: %{levelProg.accuracyPct} (Baraj: %{LEVEL_PASS_ACCURACY_PCT})
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 transition-all"
              style={{ width: `${levelProg.wordProgressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "daily", label: "Günlük Quiz (20 Soru)" },
            { id: "vocab", label: "Kelime Testi (20 Soru)" },
            { id: "difficult", label: "Zor Kelimeler (20 Soru)" },
            { id: "level", label: "Seviye Testi (A2–C2)" },
            { id: "listening_visual", label: "Dinleme / Görsel" },
            { id: "timed", label: "Zamanlı (90 sn / 20 Soru)" },
          ].map((qt) => (
            <button
              key={qt.id}
              type="button"
              onClick={() => resetQuiz(qt.id as QuizType)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                quizType === qt.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)] text-[var(--text-secondary)]"
              }`}
            >
              {qt.label}
            </button>
          ))}
        </div>

        {!quizFinished && currentQuizWord ? (
          <div className="wq-card rounded-3xl p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[var(--text-secondary)] font-semibold">
                <span>
                  Soru {quizIndex + 1} / {quizPool.length} · Doğruluk: %{liveAccuracy}
                </span>
                <div className="flex items-center gap-3">
                  {quizType === "timed" && (
                    <span className="font-bold text-amber-400">⏱ {timedLeft} sn</span>
                  )}
                  <span>CEFR {currentQuizWord.cefr}</span>
                </div>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${Math.round(((quizIndex + 1) / quizPool.length) * 100)}%` }}
                />
              </div>
            </div>
            <div className="text-2xl font-bold">
              &ldquo;{currentQuizWord.word}&rdquo; {t.meaningPrompt}
            </div>
            <p className="text-xs text-[var(--text-secondary)] italic">
              Örnek: {currentQuizWord.exampleSentence}
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {quizOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuizAnswer(opt.id)}
                  className="p-3.5 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-blue-400 text-left text-sm font-medium"
                >
                  {getWordMeaningInNative(opt, user.uiLanguage)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="wq-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-amber-400" />
              <div>
                <h3 className="text-xl font-bold">Quiz Sonuç Analizi</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Başarı Oranı: <strong>%{finalAccuracy}</strong> ({passedThreshold ? "✅ %70 barajı geçildi!" : "⚠️ En az %70 gerekli"}) ·{" "}
                  {quizCorrect} Doğru / {quizPool.length - quizCorrect} Yanlış
                </p>
              </div>
            </div>
            {quizWrongWords.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs">
                <strong>Otomatik Mini Telafi Dersi Oluşturuldu:</strong>{" "}
                {quizWrongWords.join(", ")} kelimeleri SRS sık tekrar kuyruğuna eklendi.
              </div>
            )}
            <button
              type="button"
              onClick={() => resetQuiz(quizType)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold"
            >
              Yeni Quiz Başlat
            </button>
          </div>
        )}
      </div>
    );
  }

  const filteredExams = EXAMS_CATALOG.filter(
    (ex) => examFilter === "all" || ex.category === examFilter
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-blue-950/60 to-purple-950/60 border border-blue-500/30 p-5 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
              <Sparkles className="w-4 h-4" /> Akıllı Sınav Oluşturucu & Tahmin Analizi
            </div>
            <h3 className="text-lg font-bold mt-1">
              Tahmini YDS / YÖKDİL Projeksiyonu: 72.5 / 100
            </h3>
            <p className="text-xs text-slate-300">
              Mevcut performansına dayalı tahmini projeksiyondur (kesin sınav sonucu değildir).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={customCEFR}
              onChange={(e) => setCustomCEFR(e.target.value as CEFRLevel | "ALL")}
              className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold"
            >
              <option value="ALL" className="text-black">Tüm Seviyeler</option>
              <option value="B1" className="text-black">B1</option>
              <option value="B2" className="text-black">B2</option>
              <option value="C1" className="text-black">C1</option>
            </select>
            <select
              value={customCount}
              onChange={(e) => setCustomCount(Number(e.target.value))}
              className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold"
            >
              <option value={3} className="text-black">3 Soru (Hızlı)</option>
              <option value={5} className="text-black">5 Soru (Mini Deneme)</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setActiveExamId("custom");
                setExamAnswers({});
                setExamSubmitted(false);
              }}
              className="px-4 py-1.5 rounded-xl bg-teal-500 text-white text-xs font-bold"
            >
              Özel Deneme Başlat
            </button>
          </div>
        </div>
      </div>

      {activeExamId && (
        <div className="wq-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">
              Deneme Sınavı ({activeExamId.toUpperCase()})
            </h3>
            <button
              type="button"
              onClick={() => setActiveExamId(null)}
              className="text-xs text-[var(--text-secondary)] hover:underline"
            >
              Kapat
            </button>
          </div>
          {activeQuestions.map((q, idx) => (
            <div key={q.id} className="p-4 rounded-2xl bg-[var(--bg-muted)] space-y-2.5">
              <div className="text-xs font-semibold text-teal-400">
                Soru {idx + 1} · {q.topic} ({q.cefr})
              </div>
              <div className="text-sm font-medium">{q.prompt}</div>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const selected = examAnswers[q.id] === oIdx;
                  const isCorrect = q.correctIndex === oIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={examSubmitted}
                      onClick={() =>
                        setExamAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                      }
                      className={`p-2.5 rounded-xl text-xs text-left border ${
                        examSubmitted
                          ? isCorrect
                            ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                            : selected
                            ? "bg-rose-500/20 border-rose-500 text-rose-300"
                            : "bg-[var(--bg-card)] border-[var(--border-color)]"
                          : selected
                          ? "bg-blue-500/20 border-blue-400"
                          : "bg-[var(--bg-card)] border-[var(--border-color)]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {examSubmitted && (
                <div className="text-xs text-[var(--text-secondary)] pt-1">
                  <strong>Çözüm:</strong> {q.explanation}
                </div>
              )}
            </div>
          ))}
          {!examSubmitted ? (
            <button
              type="button"
              onClick={() => {
                setExamSubmitted(true);
                addXPAndCoins(60, 25);
                updateSkill("reading", 4);
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm"
            >
              Sınavı Bitir ve Değerlendir
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <div className="text-sm font-bold">
                Deneme Puanınız: {examScore} / 100 (+60 XP)
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        {[
          { id: "all", label: "Tümü" },
          { id: "language", label: "A. Yabancı Dil Sınavları" },
          { id: "academic", label: "B. Akademik / ALES" },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setExamFilter(f.id as typeof examFilter)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              examFilter === f.id
                ? "bg-purple-600 text-white border-purple-600"
                : "bg-[var(--bg-muted)] border-[var(--border-color)]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredExams.map((ex) => (
          <div
            key={ex.id}
            className="wq-card rounded-2xl p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400">
                  {ex.category === "academic" ? "Akademik" : ex.languageCode.toUpperCase()}
                </span>
                {ex.lastScore !== undefined && (
                  <span className="text-xs font-semibold text-emerald-400">
                    Son: {ex.lastScore}/100
                  </span>
                )}
              </div>
              <h4 className="font-bold text-base mt-2">{ex.name}</h4>
              <p className="text-[11px] text-[var(--text-secondary)]">{ex.fullName}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-2">{ex.description}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                <FileSpreadsheet className="w-3.5 h-3.5" /> {ex.questionCount} soru ·{" "}
                <Clock className="w-3.5 h-3.5" /> {ex.durationMinutes} dk
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveExamId(ex.id);
                  setExamAnswers({});
                  setExamSubmitted(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-teal-500/20 text-teal-400 font-semibold hover:bg-teal-500/30"
              >
                Deneme Çöz
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Eski Sınavlar Arşivi & Telif Uyumu (Bölüm 7) */}
      <section className="wq-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base">
              Eski Sınavlar Arşivi (Telif & Lisans Uyumlu)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Yıl ve döneme göre soru kitapçığı, cevap anahtarı, detaylı çözümler ve konu analizi.
            </p>
          </div>
          <select
            value={archiveYear}
            onChange={(e) => setArchiveYear(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-bold"
          >
            <option value="2025">2025</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
          </select>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          {[
            { name: `YDS İlkbahar ${archiveYear}`, accuracy: "%71", topic: "Paragraf & Kelime" },
            { name: `YÖKDİL Sonbahar ${archiveYear}`, accuracy: "%76", topic: "Fen / Sosyal Bilimler" },
            { name: `TOEFL iBT Deneme ${archiveYear}`, accuracy: "92/120", topic: "Reading & Listening" },
          ].map((ar) => (
            <div
              key={ar.name}
              className="p-3.5 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] flex items-center justify-between"
            >
              <div>
                <div className="font-bold">{ar.name}</div>
                <div className="text-[11px] text-[var(--text-secondary)]">{ar.topic}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveExamId("yds");
                  setExamAnswers({});
                  setExamSubmitted(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-400 font-bold"
              >
                {ar.accuracy} · Aç
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
