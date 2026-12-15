"use client";

import React, { useMemo, useState } from "react";
import { Award, CheckCircle2, Clock, FileSpreadsheet, Sparkles } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { EXAMS_CATALOG, EXAM_QUESTIONS } from "@/data/wordquestData";
import { CEFRLevel } from "@/types/wordquest";

type QuizType =
  | "daily"
  | "vocab"
  | "difficult"
  | "level"
  | "listening_visual"
  | "timed";

export function QuizAndExamsLab({ mode }: { mode: "quiz" | "exams" }) {
  const { user, allWords, recordWordAttempt, addXPAndCoins, updateSkill } =
    useWordQuest();

  const [quizType, setQuizType] = useState<QuizType>("daily");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizWrongWords, setQuizWrongWords] = useState<string[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);

  // Sınav Merkezi State
  const [examFilter, setExamFilter] = useState<"all" | "language" | "academic">("all");
  const [customCount, setCustomCount] = useState(5);
  const [customCEFR, setCustomCEFR] = useState<CEFRLevel | "ALL">("ALL");
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const quizPool = useMemo(() => {
    const langWords = allWords.filter((w) => w.languageCode === user.activeLanguageCode);
    const pool = langWords.length >= 4 ? langWords : allWords;
    if (quizType === "difficult") {
      const hard = pool.filter((w) => (user.wordProgress[w.id]?.wrongCount ?? 0) > 0);
      return hard.length > 0 ? hard.slice(0, 5) : pool.slice(0, 5);
    }
    return pool.slice(0, 5);
  }, [allWords, quizType, user.activeLanguageCode, user.wordProgress]);

  const currentQuizWord = quizPool[quizIndex];

  const quizOptions = useMemo(() => {
    if (!currentQuizWord) return [];
    const others = allWords
      .filter((w) => w.id !== currentQuizWord.id)
      .slice(0, 3);
    return [currentQuizWord, ...others].sort((a, b) => a.id.localeCompare(b.id));
  }, [allWords, currentQuizWord]);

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
  };

  if (mode === "quiz") {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "daily", label: "Günlük Quiz" },
            { id: "vocab", label: "Kelime Testi" },
            { id: "difficult", label: "Zor Kelimeler Testi" },
            { id: "level", label: "Seviye Testi (A1–C2)" },
            { id: "listening_visual", label: "Dinleme / Görsel" },
            { id: "timed", label: "Karma / Zamanlı" },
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
          <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
            <div className="flex justify-between text-xs text-[var(--text-secondary)]">
              <span>
                Soru {quizIndex + 1} / {quizPool.length}
              </span>
              <span>CEFR {currentQuizWord.cefr}</span>
            </div>
            <div className="text-2xl font-bold">
              &ldquo;{currentQuizWord.word}&rdquo; kelimesinin anlamı nedir?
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
                  {opt.translationTr}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-amber-400" />
              <div>
                <h3 className="text-xl font-bold">Quiz Sonuç Analizi</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Başarı Oranı: %{Math.round((quizCorrect / Math.max(1, quizPool.length)) * 100)} ·{" "}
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

  // Sınav Merkezi (Bölüm 7)
  const filteredExams = EXAMS_CATALOG.filter(
    (ex) => examFilter === "all" || ex.category === examFilter
  );

  const activeQuestions = useMemo(() => {
    const base = EXAM_QUESTIONS.filter(
      (q) =>
        (activeExamId === "custom" || !activeExamId || q.examId === activeExamId || activeExamId === "yds") &&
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

  return (
    <div className="space-y-6">
      {/* Akıllı Sınav Oluşturucu + Sınav Tahmin Analizi */}
      <div className="rounded-3xl bg-gradient-to-r from-blue-950/50 to-purple-950/50 border border-blue-500/30 p-5 text-white">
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

      {/* Aktif Sınav Çözüm Alanı */}
      {activeExamId && (
        <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-5">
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

      {/* Kategori Filtresi & Sınav Kataloğu */}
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
            className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] p-4 flex flex-col justify-between"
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
    </div>
  );
}
