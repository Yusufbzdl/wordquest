"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Bookmark, Brain, Check, Eye, EyeOff, RotateCcw, Volume2, X } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { speakText } from "@/lib/speech";
import { getWordMeaningInNative, UI_STRINGS } from "@/lib/i18n";
import {
  fetchWordTranslation,
  hasRealTranslation,
  isPlaceholderTranslation,
} from "@/lib/translate";
import { calculateGeneralCEFR, getVerifiedWordCount } from "@/lib/algorithms";
import { WordItem, WordSense } from "@/types/wordquest";

type LearningMethod =
  | "card"
  | "cloze"
  | "en_to_tr"
  | "tr_to_en"
  | "dictation"
  | "missing_letter"
  | "visual_match";

export function VocabCardsLab() {
  const { user, allWords, activeLanguageProfile, recordWordAttempt, toggleNotebook } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const userLevel = calculateGeneralCEFR(
    getVerifiedWordCount(user, user.activeLanguageCode),
    activeLanguageProfile.skills
  ).level;

  const langWords = useMemo(() => {
    // Yalnızca üstte seçilen aktif dilin kelimeleri; düşükten yükseğe (kullanıcı seviyesinden C2'ye) sıralı
    const order: Record<string, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
    const filtered = allWords.filter((w) => w.languageCode === user.activeLanguageCode);
    const minOrder = order[userLevel] ?? 1;
    // Kullanıcının mevcut seviyesinden başlayıp yukarı doğru (örn. A2 -> B1 -> B2 -> C1 -> C2), sonra kalanlar
    const fromUserLevelUp = filtered.filter((w) => (order[w.cefr] ?? 1) >= minOrder);
    const belowUserLevel = filtered.filter((w) => (order[w.cefr] ?? 1) < minOrder);
    return [...fromUserLevelUp, ...belowUserLevel];
  }, [allWords, user.activeLanguageCode, userLevel]);

  const [index, setIndex] = useState(0);
  const [method, setMethod] = useState<LearningMethod>("card");
  const [answerInput, setAnswerInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showMeaning, setShowMeaning] = useState(false);
  const [showGrammarTip, setShowGrammarTip] = useState(false);
  const [fetchedDict, setFetchedDict] = useState<{
    wordId: string;
    senses: WordSense[];
    ipa: string | null;
  } | null>(null);
  const [mnemonicDraft, setMnemonicDraft] = useState<{
    wordId: string;
    text: string;
  } | null>(null);
  const [mnemonicsMap, setMnemonicsMap] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState<number>(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setStartedAt(Date.now());
      try {
        const saved = localStorage.getItem("wordquest_mnemonics_v1");
        if (saved) setMnemonicsMap(JSON.parse(saved));
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const current: WordItem = langWords[index % langWords.length];
  const progress = user.wordProgress[current.id];
  const inNotebook = user.personalNotebook.includes(current.id);
  const liveSenses =
    current.meanings && current.meanings.length > 0
      ? current.meanings
      : fetchedDict?.wordId === current.id
        ? fetchedDict.senses
        : [];
  const liveIpa = fetchedDict?.wordId === current.id ? fetchedDict.ipa : null;
  const mnemonicInput =
    mnemonicDraft?.wordId === current.id
      ? mnemonicDraft.text
      : (mnemonicsMap[current.id] ?? "");
  const setMnemonicInput = (text: string) =>
    setMnemonicDraft({ wordId: current.id, text });

  // Canlı Çoklu Anlam (Polysemy) Sözlük Sorgusu (İngilizce frekans kelimeleri için)
  useEffect(() => {
    if (current.languageCode !== "en" || (current.meanings && current.meanings.length > 0)) {
      return;
    }
    let cancelled = false;
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(current.word)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data) || !data[0]) return;
        const entry = data[0];
        const extracted: WordSense[] = [];
        for (const m of entry.meanings ?? []) {
          for (const d of (m.definitions ?? []).slice(0, 2)) {
            extracted.push({
              pos: m.partOfSpeech ?? "noun",
              meaning: d.definition,
              example: d.example,
            });
            if (extracted.length >= 4) break;
          }
          if (extracted.length >= 4) break;
        }
        setFetchedDict({
          wordId: current.id,
          senses: extracted,
          ipa: entry.phonetic ?? null,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [current]);

  const saveMnemonic = () => {
    const updated = { ...mnemonicsMap, [current.id]: mnemonicInput.trim() };
    setMnemonicsMap(updated);
    try {
      localStorage.setItem("wordquest_mnemonics_v1", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const [fetchedTrans, setFetchedTrans] = useState<{
    key: string;
    text: string;
  } | null>(null);
  const transKey = `${current.id}|${user.uiLanguage}`;
  const liveTranslation =
    fetchedTrans?.key === transKey ? fetchedTrans.text : null;

  useEffect(() => {
    if (current.languageCode === user.uiLanguage) return;
    const needsFetch =
      (user.uiLanguage === "tr" &&
        isPlaceholderTranslation(current.word, current.translationTr)) ||
      (user.uiLanguage === "en" &&
        isPlaceholderTranslation(current.word, current.translationEn)) ||
      (user.uiLanguage !== "tr" && user.uiLanguage !== "en");
    if (!needsFetch) return;
    let cancelled = false;
    fetchWordTranslation(current.languageCode, user.uiLanguage, current.word).then(
      (res) => {
        if (!cancelled && res) {
          setFetchedTrans({ key: transKey, text: res });
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [current, user.uiLanguage, transKey]);

  const options = useMemo(() => {
    const pool = langWords.filter((w) => w.id !== current.id && hasRealTranslation(w));
    const others = (pool.length >= 3 ? pool : allWords.filter((w) => w.id !== current.id && hasRealTranslation(w))).slice(0, 3);
    return [current, ...others].sort((a, b) => a.word.localeCompare(b.word));
  }, [allWords, langWords, current]);

  const currentMeaning =
    liveTranslation ?? getWordMeaningInNative(current, user.uiLanguage);

  const nextCard = () => {
    setIndex((i) => (i + 1) % langWords.length);
    setAnswerInput("");
    setFeedback(null);
    setShowMeaning(false);
    setStartedAt(Date.now());
  };

  const handleSRS = (isCorrect: boolean, label: string) => {
    const elapsed = Math.max(500, Date.now() - startedAt);
    recordWordAttempt(current, isCorrect, elapsed, label);
    setFeedback(
      isCorrect
        ? `"${current.word}" için başarılı tekrar kaydedildi (+15 XP).`
        : `"${current.word}" sık tekrar listesine alındı.`
    );
    setTimeout(nextCard, 650);
  };

  const maskedWord = useMemo(() => {
    return current.word
      .split("")
      .map((ch, idx) => (idx === 0 || idx === current.word.length - 1 || idx % 2 === 0 ? ch : "_"))
      .join(" ");
  }, [current.word]);

  const handleInteractiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = answerInput.trim().toLowerCase();
    const target =
      method === "tr_to_en" || method === "dictation" || method === "missing_letter"
        ? current.word.toLowerCase()
        : currentMeaning.toLowerCase();
    const ok = cleaned.length >= 2 && target.includes(cleaned);
    handleSRS(ok, `Yöntem: ${method}`);
  };

  return (
    <div className="space-y-5">
      {/* 9 Etkileşimli Öğrenme Yöntemi Seçici */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "card", label: "Çok Boyutlu Kart" },
          { id: "cloze", label: "Cloze (Cümle Boşluğu)" },
          { id: "en_to_tr", label: "Yabancı → Türkçe" },
          { id: "tr_to_en", label: "Türkçe → Yabancı" },
          { id: "dictation", label: "Dikte (Dinle & Yaz)" },
          { id: "missing_letter", label: "Eksik Harf Tamamlama" },
          { id: "visual_match", label: "Görsel ↔ Kelime" },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMethod(m.id as LearningMethod);
              setFeedback(null);
              setAnswerInput("");
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              method === m.id
                ? "bg-teal-500 text-white border-teal-500"
                : "bg-[var(--bg-muted)] border-[var(--border-color)] text-[var(--text-secondary)]"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Deck Progress Bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 transition-all"
            style={{
              width: `${(((index % langWords.length) + 1) / langWords.length) * 100}%`,
            }}
          />
        </div>
        <span className="text-xs font-bold text-[var(--text-secondary)]">
          {(index % langWords.length) + 1} / {langWords.length}
        </span>
      </div>

      {/* Ana Kart */}
      <div className="wq-card rounded-3xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-400">
              {current.cefr}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400">
              {current.partOfSpeech}
            </span>
            {progress && (
              <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400">
                Hatırlama: %{progress.recallProbability} ({progress.correctCount}/
                {progress.correctCount + progress.wrongCount})
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGrammarTip((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-500/15 text-indigo-400 text-xs font-bold hover:bg-indigo-500/25"
            >
              💡 {user.uiLanguage === "tr" ? "Gramer İpucu" : "Grammar Tip"}
            </button>
            <button
              type="button"
              onClick={() => speakText(current.word, current.languageCode, 0.9)}
              className="px-3 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 flex items-center gap-2"
              title="Audio"
            >
              <Volume2 className="w-4 h-4 text-teal-400" />
              <span className="flex items-end gap-0.5 h-3">
                <span className="w-0.5 h-1.5 bg-teal-400 rounded-full" />
                <span className="w-0.5 h-3 bg-indigo-400 rounded-full" />
                <span className="w-0.5 h-2 bg-teal-400 rounded-full" />
                <span className="w-0.5 h-2.5 bg-indigo-400 rounded-full" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => toggleNotebook(current.id)}
              className={`p-2 rounded-xl border ${
                inNotebook
                  ? "bg-amber-500/20 border-amber-400 text-amber-400"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)]"
              }`}
              title="Kişisel Sözlüğe Ekle/Çıkar"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {method === "card" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="text-4xl">{current.visualEmoji}</div>
                <div>
                  <h3 className="text-3xl font-extrabold">{current.word}</h3>
                  <div className="text-sm text-[var(--text-secondary)]">
                    {liveIpa ?? current.ipa}
                    {showMeaning && (
                      <>
                        {" "}
                        —{" "}
                        <strong className="text-teal-400">
                          {currentMeaning}
                        </strong>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMeaning((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-500/15 text-teal-400 border border-teal-500/30 text-xs font-bold hover:bg-teal-500/25 transition-colors"
              >
                {showMeaning ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    {user.uiLanguage === "tr" ? "Anlamı Gizle" : "Hide Meaning"}
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    {user.uiLanguage === "tr" ? "Anlamı Göster" : "Show Meaning"}
                  </>
                )}
              </button>
            </div>

            {/* Çoklu Anlamlar / Polysemy (Senses) */}
            {showMeaning && liveSenses.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)] space-y-1.5 text-xs">
                <div className="font-bold text-teal-400">
                  Çoklu Anlamlar / Bağlamlar ({liveSenses.length} anlam)
                </div>
                {liveSenses.map((s, idx) => (
                  <div key={idx} className="leading-snug">
                    <span className="font-bold text-purple-400 mr-1.5">[{s.pos}]</span>
                    <span>{s.meaning}</span>
                    {s.example && (
                      <span className="text-[var(--text-secondary)] italic ml-1.5">
                        — &ldquo;{s.example}&rdquo;
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Mnemonic (Hafıza İpucu) */}
            <div className="flex gap-2 items-center text-xs">
              <Brain className="w-4 h-4 text-purple-400 shrink-0" />
              <input
                type="text"
                value={mnemonicInput}
                onChange={(e) => setMnemonicInput(e.target.value)}
                placeholder="Kişisel hafıza ipucu (Mnemonic) ekle..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)]"
              />
              <button
                type="button"
                onClick={saveMnemonic}
                className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold"
              >
                Kaydet
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-muted)]">
              <div className="text-sm font-medium">&ldquo;{current.exampleSentence}&rdquo;</div>
              {showMeaning && current.exampleTranslationTr && (
                <div className="text-xs text-[var(--text-secondary)] mt-1">
                  {current.exampleTranslationTr}
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-muted)]">
                <strong>Çoğul:</strong> {current.plural ?? "—"} · <strong>Kullanım:</strong>{" "}
                {current.usageContext}
                <div className="mt-1">
                  <strong>Eş anlamlı:</strong> {current.synonyms.join(", ") || "—"} ·{" "}
                  <strong>Zıt:</strong> {current.antonyms.join(", ") || "—"}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-muted)]">
                <div>
                  <strong>Collocations:</strong> {current.collocations.join(" · ") || "—"}
                </div>
                <div className="mt-1">
                  <strong>Kelime Ailesi:</strong>{" "}
                  {Object.entries(current.wordFamily)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(" | ")}
                </div>
              </div>
            </div>

            {showGrammarTip && (
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-xs space-y-1">
                <strong className="text-indigo-400">
                  {user.uiLanguage === "tr" ? "Bağlamsal Gramer Notu:" : "Contextual Grammar Note:"}
                </strong>
                <div>
                  {current.partOfSpeech.toUpperCase()} · {current.nuances}
                </div>
              </div>
            )}

            <p className="text-xs text-[var(--text-secondary)]">
              <strong>Nüans:</strong> {current.nuances}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleSRS(true, "Kelime Kartı")}
                className="flex-1 min-w-[120px] py-2.5 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-semibold text-sm flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" /> {t.iKnow}
              </button>
              <button
                type="button"
                onClick={() => handleSRS(false, "Kelime Kartı - Tekrar")}
                className="flex-1 min-w-[120px] py-2.5 px-4 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 font-semibold text-sm flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> {t.reviewAgain}
              </button>
              <button
                type="button"
                onClick={() => handleSRS(false, "Kelime Kartı - Bilmiyorum")}
                className="flex-1 min-w-[120px] py-2.5 px-4 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 font-semibold text-sm flex items-center justify-center gap-1.5"
              >
                <X className="w-4 h-4" /> {t.dontKnow}
              </button>
            </div>
          </div>
        )}

        {(method === "en_to_tr" || method === "visual_match") && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <div className="text-5xl mb-2">{current.visualEmoji}</div>
              <div className="text-2xl font-bold">
                {method === "visual_match"
                  ? "Bu görseli anlatan kelime hangisi?"
                  : current.word}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSRS(opt.id === current.id, method)}
                  className="p-3.5 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 text-sm font-semibold text-left"
                >
                  {method === "visual_match" ? opt.word : getWordMeaningInNative(opt, user.uiLanguage)}
                </button>
              ))}
            </div>
          </div>
        )}

        {(method === "tr_to_en" || method === "dictation" || method === "missing_letter" || method === "cloze") && (
          <form onSubmit={handleInteractiveSubmit} className="space-y-4">
            <div className="p-5 rounded-2xl bg-[var(--bg-muted)] text-center">
              {method === "cloze" && (
                <div className="space-y-2">
                  <div className="text-xs text-teal-400 font-bold">
                    Cloze Deletion — Cümledeki boşluğu bağlama göre tamamla
                  </div>
                  <div className="text-base font-bold">
                    {current.exampleSentence.replace(
                      new RegExp(current.word, "i"),
                      "______"
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    İpucu: {currentMeaning}
                  </div>
                </div>
              )}
              {method === "tr_to_en" && (
                <div className="text-xl font-bold">{currentMeaning}</div>
              )}
              {method === "dictation" && (
                <button
                  type="button"
                  onClick={() => speakText(current.word, current.languageCode, 0.8)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white text-sm font-semibold"
                >
                  <Volume2 className="w-4 h-4" /> Sesi Dinle ve Yaz
                </button>
              )}
              {method === "missing_letter" && (
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">
                    {currentMeaning}
                  </div>
                  <div className="text-2xl font-mono font-bold tracking-widest">
                    {maskedWord}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Cevabınızı yazın..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-teal-500 text-white font-semibold text-sm"
              >
                Kontrol Et
              </button>
            </div>
          </form>
        )}

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-teal-500/15 border border-teal-500/30 text-xs font-medium text-teal-400">
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
}
