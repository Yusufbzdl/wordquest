"use client";

import React, { useMemo, useState } from "react";
import {
  Bot,
  Check,
  Download,
  Mic,
  Plane,
  Plus,
  Search,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import {
  PARAGRAPH_EXERCISES,
  SUPPORTED_LANGUAGES,
  TRAVEL_CATEGORIES,
  TRAVEL_PHRASES,
} from "@/data/wordquestData";
import { evaluateParagraphTranslation } from "@/lib/algorithms";
import { speakText } from "@/lib/speech";
import { getWordMeaningInNative } from "@/lib/i18n";
import { ParagraphRubricResult, WordItem } from "@/types/wordquest";

export function ParagraphLab() {
  const { user, allWords, addXPAndCoins, updateSkill, toggleNotebook } = useWordQuest();
  const [exIndex, setExIndex] = useState(0);
  const [translation, setTranslation] = useState("");
  const [result, setResult] = useState<ParagraphRubricResult | null>(null);
  const [speed, setSpeed] = useState(1);
  const [selectedWordPopup, setSelectedWordPopup] = useState<WordItem | null>(null);
  const [minedNotice, setMinedNotice] = useState<string | null>(null);

  const exercise = PARAGRAPH_EXERCISES[exIndex % PARAGRAPH_EXERCISES.length];

  const findWordForToken = (token: string): WordItem | undefined => {
    const clean = token.replace(/[.,!?;:"]/g, "").toLowerCase();
    if (clean.length < 3) return undefined;
    return allWords.find((w) => w.word.toLowerCase() === clean) ??
      allWords.find((w) => clean.length >= 4 && w.word.toLowerCase().includes(clean));
  };

  const getTokenClass = (token: string): string => {
    const matched = findWordForToken(token);
    if (!matched) return "hover:bg-teal-500/20 rounded px-0.5 transition-colors";
    const status = user.wordProgress[matched.id]?.status;
    if (status === "learned") {
      return "bg-emerald-500/15 text-emerald-500 rounded px-1 transition-colors";
    }
    if (status === "review" || status === "unknown") {
      return "bg-amber-500/20 text-amber-500 border-b border-amber-400 rounded px-1 transition-colors";
    }
    return "border-b border-blue-400/70 hover:bg-blue-500/15 rounded px-0.5 transition-colors";
  };

  const handleSentenceMining = () => {
    try {
      const key = "wordquest_mined_sentences_v1";
      const raw = typeof window !== "undefined" ? localStorage.getItem(key) : null;
      const existing: string[] = raw ? JSON.parse(raw) : [];
      if (!existing.includes(exercise.text)) {
        localStorage.setItem(key, JSON.stringify([exercise.text, ...existing].slice(0, 50)));
      }
    } catch {
      // ignore storage errors
    }
    addXPAndCoins(10, 5);
    setMinedNotice("Cümle çalışma destene (Sentence Mining) kaydedildi (+10 XP)!");
    setTimeout(() => setMinedNotice(null), 3000);
  };

  const handleEvaluate = () => {
    const res = evaluateParagraphTranslation(exercise, translation, allWords);
    setResult(res);
    if (res.totalScore >= 50) {
      addXPAndCoins(35, 15);
      updateSkill("reading", 4);
      updateSkill("writing", 5);
    }
  };

  const handleWordClick = (token: string) => {
    const found = findWordForToken(token);
    if (found) setSelectedWordPopup(found);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2">
          {PARAGRAPH_EXERCISES.map((ex, i) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setExIndex(i);
                setResult(null);
                setTranslation("");
                setSelectedWordPopup(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                exIndex === i
                  ? "bg-teal-500 text-white border-teal-500"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)]"
              }`}
            >
              {ex.cefr} · {ex.title}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {[0.75, 1, 1.2].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSpeed(s);
                speakText(exercise.text, exercise.languageCode, s);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs border ${
                speed === s
                  ? "bg-blue-500/20 border-blue-400 text-blue-400"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)]"
              }`}
            >
              🔊 {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-teal-400">
            {exercise.theme} · LingQ Modu (Kelimelere dokunarak sözlüğü aç)
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 font-medium">Bilinen</span>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-500 font-medium">Tekrar</span>
            <span className="px-2 py-0.5 rounded border-b border-blue-400 text-blue-400 font-medium">Yeni</span>
            <button
              type="button"
              onClick={handleSentenceMining}
              className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-400/40 font-semibold hover:bg-indigo-500/25"
            >
              ⛏️ Cümleyi Madenle
            </button>
          </div>
        </div>
        {minedNotice && (
          <div className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/30 rounded-xl px-3 py-2">
            {minedNotice}
          </div>
        )}
        <p className="text-base leading-relaxed">
          {exercise.text.split(" ").map((tok, idx) => (
            <span
              key={idx}
              onClick={() => handleWordClick(tok)}
              className={`cursor-pointer ${getTokenClass(tok)}`}
            >
              {tok}{" "}
            </span>
          ))}
        </p>

        {selectedWordPopup && (
          <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-between text-xs">
            <div>
              <strong>{selectedWordPopup.word}</strong> ({selectedWordPopup.ipa}) —{" "}
              {getWordMeaningInNative(selectedWordPopup, user.uiLanguage)}
            </div>
            <button
              type="button"
              onClick={() => toggleNotebook(selectedWordPopup.id)}
              className="px-2.5 py-1 rounded-lg bg-teal-500 text-white font-semibold"
            >
              Deftere Ekle
            </button>
          </div>
        )}

        <textarea
          rows={4}
          value={translation}
          onChange={(e) => setTranslation(e.target.value)}
          placeholder="Paragrafın Türkçe çevirisini buraya yazın..."
          className="w-full p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
        />

        <button
          type="button"
          onClick={handleEvaluate}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm"
        >
          100 Puanlık Rubrik ile Puanla
        </button>

        {result && (
          <div className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-base">Toplam Puan</span>
              <span className="text-2xl font-extrabold text-teal-400">
                {result.totalScore} / 100
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-[var(--bg-card)]">
                Anlam: <strong>{result.meaningScore}/40</strong>
              </div>
              <div className="p-2 rounded-xl bg-[var(--bg-card)]">
                Kelime: <strong>{result.vocabularyScore}/25</strong>
              </div>
              <div className="p-2 rounded-xl bg-[var(--bg-card)]">
                Dil Bilgisi: <strong>{result.grammarScore}/20</strong>
              </div>
              <div className="p-2 rounded-xl bg-[var(--bg-card)]">
                Cümle Yapısı: <strong>{result.sentenceStructureScore}/10</strong>
              </div>
              <div className="p-2 rounded-xl bg-[var(--bg-card)]">
                Yazım: <strong>{result.spellingScore}/5</strong>
              </div>
            </div>
            <ul className="text-xs text-[var(--text-secondary)] list-disc pl-4 space-y-1">
              {result.feedback.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
            <div className="text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-color)]">
              <strong>Referans Çeviri:</strong> {exercise.referenceTranslationTr}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function SpeakingLab() {
  const { user, allWords, addXPAndCoins, updateSkill } = useWordQuest();
  const [accent, setAccent] = useState("Amerikan (US)");
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [analysis, setAnalysis] = useState<{
    clarity: number;
    fluency: number;
    note: string;
  } | null>(null);
  const [historyScores, setHistoryScores] = useState<number[]>([74, 79, 82, 85]);
  const [shadowingPhase, setShadowingPhase] = useState<string | null>(null);

  const startShadowing = () => {
    if (shadowingPhase) return;
    speakText(sample.exampleSentence, sample.languageCode, 1.0);
    setShadowingPhase("Dinle ve anında eşlik et... (3)");
    setTimeout(() => setShadowingPhase("Şimdi eşzamanlı tekrarla! (2)"), 1100);
    setTimeout(() => setShadowingPhase("Şimdi eşzamanlı tekrarla! (1)"), 2200);
    setTimeout(() => {
      setShadowingPhase("Harika! Gölgeleme (Shadowing) turu tamamlandı (+15 XP).");
      addXPAndCoins(15, 5);
      updateSkill("speaking", 3);
      setTimeout(() => setShadowingPhase(null), 2500);
    }, 3300);
  };

  const sample = useMemo(
    () =>
      allWords.find((w) => w.languageCode === user.activeLanguageCode) ??
      allWords[0],
    [allWords, user.activeLanguageCode]
  );

  const activeLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === user.activeLanguageCode) ??
    SUPPORTED_LANGUAGES[0];

  const simulateSpeechCheck = () => {
    setRecording(true);
    setAnalysis(null);
    setTimeout(() => {
      setRecording(false);
      setTranscript(sample.exampleSentence);
      setAnalysis({
        clarity: 88,
        fluency: 84,
        note: `Anlaşılabilirlik yüksek (%88). "${sample.word}" vurgusu ve hece akışı doğal bulundu.`,
      });
      setHistoryScores((prev) => [...prev.slice(-4), 88]);
      addXPAndCoins(25, 10);
      updateSkill("speaking", 5);
    }, 1100);
  };

  return (
    <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-lg">Telaffuz ve Konuşma Laboratuvarı</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Katı aksan taklidi yerine anlaşılabilirlik, ses doğruluğu ve akıcılık ölçülür.
          </p>
        </div>
        <select
          value={accent}
          onChange={(e) => setAccent(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-semibold"
        >
          {activeLang.accentOptions.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <div className="p-5 rounded-2xl bg-[var(--bg-muted)] space-y-3">
        <div className="text-xs font-semibold text-teal-400">
          Hedef Cümle · {sample.word} ({sample.ipa})
        </div>
        <div className="text-xl font-bold">&ldquo;{sample.exampleSentence}&rdquo;</div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => speakText(sample.exampleSentence, sample.languageCode, 0.95)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/20 text-blue-400 text-xs font-semibold"
          >
            <Volume2 className="w-4 h-4" /> Doğal Hız
          </button>
          <button
            type="button"
            onClick={() => speakText(sample.exampleSentence, sample.languageCode, 0.65)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-400 text-xs font-semibold"
          >
            <Volume2 className="w-4 h-4" /> Yavaşlatılmış (0.65x)
          </button>
          <button
            type="button"
            onClick={startShadowing}
            disabled={Boolean(shadowingPhase)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-500 border border-amber-400/40 text-xs font-semibold disabled:opacity-60"
          >
            🎧 Gölgeleme (Shadowing)
          </button>
          <button
            type="button"
            onClick={simulateSpeechCheck}
            disabled={recording}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-teal-500 text-white text-xs font-bold"
          >
            <Mic className="w-4 h-4" />
            {recording ? "Ses Analiz Ediliyor..." : "Sesini Kaydet & Analiz Et"}
          </button>
        </div>
        {shadowingPhase && (
          <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-bold text-amber-400">
            {shadowingPhase}
          </div>
        )}
      </div>

      {analysis && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-xs">
          <div className="font-bold text-emerald-400">
            Algılanan: &ldquo;{transcript}&rdquo;
          </div>
          <div className="flex gap-4">
            <span>Anlaşılabilirlik: <strong>%{analysis.clarity}</strong></span>
            <span>Akıcılık: <strong>%{analysis.fluency}</strong></span>
          </div>
          <p className="text-[var(--text-secondary)]">{analysis.note}</p>
        </div>
      )}

      {/* Telaffuz Gelişim Grafiği (Bölüm 18) */}
      <div className="p-4 rounded-2xl bg-[var(--bg-muted)] space-y-2">
        <div className="text-xs font-bold">Telaffuz Gelişim Grafiği (Son Oturumlar)</div>
        <div className="flex items-end gap-2 h-20">
          {historyScores.map((sc, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-indigo-600 to-teal-400"
                style={{ height: `${Math.round(sc * 0.65)}px` }}
              />
              <span className="text-[10px] font-bold">%{sc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TravelModeLab() {
  const { addXPAndCoins } = useWordQuest();
  const [selectedCat, setSelectedCat] = useState("Restoran");
  const [offlineDownloaded, setOfflineDownloaded] = useState(false);

  const filtered = TRAVEL_PHRASES.filter(
    (p) => p.category === selectedCat || selectedCat === "Tümü"
  );

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-r from-teal-950/60 to-blue-950/60 border border-teal-500/30 p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
            <Plane className="w-4 h-4" /> Çevrimdışı Ülke Paketleri (12 Senaryo)
          </div>
          <h3 className="font-bold text-lg mt-1">Seyahat Modu</h3>
          <p className="text-xs text-slate-300">
            Acil durum ifadeleri, temel kalıplar ve ses dosyalarını internetsiz kullanım için cihazına indir.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOfflineDownloaded(true);
            addXPAndCoins(20, 10);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${
            offlineDownloaded
              ? "bg-emerald-500 text-white"
              : "bg-white text-slate-900"
          }`}
        >
          {offlineDownloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          {offlineDownloaded ? "Çevrimdışı Paket Hazır" : "Ülke Paketini İndir"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["Tümü", ...TRAVEL_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              selectedCat === cat
                ? "bg-teal-500 text-white border-teal-500"
                : "bg-[var(--bg-muted)] border-[var(--border-color)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {(filtered.length > 0 ? filtered : TRAVEL_PHRASES).map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] p-5 space-y-3"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-teal-400">
                {item.category} ({item.cefr})
              </span>
              <button
                type="button"
                onClick={() => speakText(item.phrase, "en", 0.9)}
                className="p-1.5 rounded-lg bg-[var(--bg-muted)]"
              >
                <Volume2 className="w-4 h-4 text-teal-400" />
              </button>
            </div>
            <div className="text-lg font-bold">{item.phrase}</div>
            <div className="text-sm text-[var(--text-secondary)]">
              {item.translationTr}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {item.keywords.map((k) => (
                <span
                  key={k.word}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-[var(--bg-muted)]"
                >
                  <strong>{k.word}</strong> ({k.meaning})
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotebookAndGrammarLab() {
  const { user, allWords, toggleNotebook, addCustomWords, addXPAndCoins } =
    useWordQuest();
  const [search, setSearch] = useState("");
  const [importText, setImportText] = useState("");
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allWords.slice(0, 8);
    return allWords.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.translationTr.toLowerCase().includes(q)
    );
  }, [allWords, search]);

  const handleImport = () => {
    const lines = importText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const created: WordItem[] = lines.map((line, i) => {
      const [w, tr] = line.split(/[-=:]/).map((s) => s.trim());
      return {
        id: `${user.activeLanguageCode}_imp_${Date.now()}_${i}`,
        languageCode: user.activeLanguageCode,
        word: w || line,
        translationTr: tr || "Özel kelime",
        translationEn: w || line,
        ipa: "/custom/",
        partOfSpeech: "noun",
        cefr: "B1",
        exampleSentence: `I am practicing "${w || line}" today.`,
        exampleTranslationTr: `Bugün "${w || line}" kelimesini çalışıyorum.`,
        synonyms: [],
        antonyms: [],
        nuances: "Kullanıcı tarafından içe aktarıldı.",
        usageContext: "Kişisel çalışma seti",
        collocations: [],
        wordFamily: {},
        categories: ["Özel Liste"],
        visualEmoji: "📝",
        difficultyWeight: 3,
      };
    });

    addCustomWords(created);
    addXPAndCoins(25, 10);
    setImportText("");
    setImportStatus(`${created.length} kelime çalışma setine eklendi!`);
  };

  return (
    <div className="space-y-6">
      {/* Çok Dilli Sözlük Arama */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Search className="w-5 h-5 text-teal-400" />
          Çok Dilli Sözlük & Kişisel Kelime Defteri
        </h3>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tüm dillerde kelime veya Türkçe anlam ara..."
          className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-sm"
        />
        <div className="grid sm:grid-cols-2 gap-3">
          {searchResults.map((w) => {
            const saved = user.personalNotebook.includes(w.id);
            return (
              <div
                key={w.id}
                className="p-3.5 rounded-2xl bg-[var(--bg-muted)] flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-sm">
                    {w.visualEmoji} {w.word}{" "}
                    <span className="text-xs font-normal text-[var(--text-secondary)]">
                      ({w.languageCode.toUpperCase()} · {w.cefr})
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {getWordMeaningInNative(w, user.uiLanguage)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleNotebook(w.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    saved ? "bg-amber-500/20 text-amber-400" : "bg-[var(--bg-card)]"
                  }`}
                >
                  {saved ? "Defterde" : "+ Ekle"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* İçe Aktarma (Import) */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-3">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Plus className="w-4 h-4 text-purple-400" />
          İçe Aktarma (Import) — Kendi Kelime Listenden Çalışma Seti Üret
        </h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Her satıra <code>Kelime - Türkçe Anlamı</code> biçiminde yazın:
        </p>
        <textarea
          rows={3}
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder={"Persistent - Azimli, ısrarcı\nEnhance - Geliştirmek, artırmak"}
          className="w-full p-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleImport}
            className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
          >
            Çalışma Seti Oluştur
          </button>
          {importStatus && (
            <span className="text-xs text-emerald-400 font-semibold">{importStatus}</span>
          )}
        </div>
      </div>

      {/* Kelime Karşılaştırma & Çoklu Dil Karşılaştırması (Modül 9 & 19) */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="wq-card rounded-3xl p-6 space-y-3">
          <h3 className="font-bold text-base">
            9. Kelime Karşılaştırma (Sık Karıştırılanlar)
          </h3>
          {[
            { pair: "Accept vs Except", diff: "Accept: Kabul etmek · Except: Hariç tutmak" },
            { pair: "Affect vs Effect", diff: "Affect: Etkilemek (fiil) · Effect: Etki (isim)" },
            { pair: "Advice vs Advise", diff: "Advice: Tavsiye (isim) · Advise: Tavsiye vermek (fiil)" },
          ].map((c) => (
            <div key={c.pair} className="p-3 rounded-xl bg-[var(--bg-muted)] text-xs">
              <strong className="text-teal-400">{c.pair}</strong>
              <div className="text-[var(--text-secondary)] mt-0.5">{c.diff}</div>
            </div>
          ))}
        </div>

        <div className="wq-card rounded-3xl p-6 space-y-3">
          <h3 className="font-bold text-base">
            19. Çoklu Dil Karşılaştırması (Tek Ekranda)
          </h3>
          <div className="p-3 rounded-xl bg-[var(--bg-muted)] text-xs space-y-1.5">
            <div className="font-bold text-indigo-400">Kavram: Fırsat / Opportunity</div>
            <div>🇬🇧 EN: <strong>Opportunity</strong> · 🇩🇪 DE: <strong>Gelegenheit</strong></div>
            <div>🇫🇷 FR: <strong>Opportunité</strong> · 🇪🇸 ES: <strong>Oportunidad</strong></div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-muted)] text-xs space-y-1.5">
            <div className="font-bold text-indigo-400">Kavram: Seyahat / Travel</div>
            <div>🇬🇧 EN: <strong>Journey</strong> · 🇩🇪 DE: <strong>Reise</strong></div>
            <div>🇫🇷 FR: <strong>Voyage</strong> · 🇮🇹 IT: <strong>Viaggio</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AITeacherLab() {
  const { user, addXPAndCoins } = useWordQuest();
  const [question, setQuestion] = useState("Go ve went arasındaki fark nedir?");
  const [messages, setMessages] = useState<
    { role: "user" | "ai"; text: string; miniQuiz?: string[] }[]
  >([
    {
      role: "ai",
      text: "Merhaba! Ben 7/24 Kişisel Yapay Zekâ Öğretmenin. Kelimeleri bağlamıyla açıklar, dil bilgisi kurallarını özetler, mini testler üretir ve haftalık gelişim raporunu hazırlarım.",
    },
  ]);

  const askAI = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    const reply = q.toLowerCase().includes("go")
      ? `"Go" fiilin yalın (Present Simple) halidir ve şimdiki/geniş zamanlı rutinlerde kullanılır. "Went" ise "go" fiilinin düzensiz geçmiş zaman (Past Simple - V2) halidir. Örnek: "I go to school every day." vs "I went to Ankara yesterday."`
      : `"${q}" konusu için bağlamsal özet: Bu yapı ${user.activeLanguageCode.toUpperCase()} dilinde hem günlük hem akademik metinlerde sık kullanılır. Önce temel kalıbı cümle içinde kurup ardından 3 soruluk mini pekiştirme testini çözmeni öneririm.`;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: q },
      {
        role: "ai",
        text: reply,
        miniQuiz: [
          "1) Yesterday I ___ to the library. (go / went)",
          "2) She usually ___ by bus. (goes / went)",
          "3) Did they ___ home early? (go / went)",
        ],
      },
    ]);
    setQuestion("");
    addXPAndCoins(15, 5);
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-400" />
            Yapay Zekâ Destekli Kişisel Öğretmen
          </h3>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-400 font-semibold">
            {user.isPremium ? "Premium Sınırsız" : "Ücretsiz Plan (Günlük Kota)"}
          </span>
        </div>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl text-sm ${
                m.role === "user"
                  ? "bg-blue-600/20 border border-blue-500/30 ml-8"
                  : "bg-[var(--bg-muted)] mr-8"
              }`}
            >
              <div>{m.text}</div>
              {m.miniQuiz && (
                <div className="mt-3 p-3 rounded-xl bg-[var(--bg-card)] text-xs space-y-1">
                  <strong className="text-teal-400">3 Soruluk Mini Test:</strong>
                  {m.miniQuiz.map((qLine) => (
                    <div key={qLine}>{qLine}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={askAI} className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Bir kelime, kural veya cümle sor..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold text-sm"
          >
            Sor
          </button>
        </form>
      </div>

      {/* Haftalık Kişisel Gelişim Raporu */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-base">
          <Sparkles className="w-4 h-4 text-teal-400" />
          Haftalık AI Gelişim Raporu
        </div>
        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-[var(--bg-muted)]">
            <strong>En Çok Hata Yapılan Konu:</strong>
            <div className="text-[var(--text-secondary)] mt-0.5">
              B2/C1 Akademik Fiiller (Abandon, Alleviate) ve Edat Uyumu
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-muted)]">
            <strong>Unutulmaya Başlayan Kelimeler:</strong>
            <div className="text-[var(--text-secondary)] mt-0.5">
              Abandon (%60), Scarcity (%65) — Bugün tekrar önerilir.
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-muted)]">
            <strong>Gelecek Hafta Çalışma Programı:</strong>
            <div className="text-[var(--text-secondary)] mt-0.5">
              Günde 15 SRS tekrarı + 10 yeni kelime + 2 paragraf çevirisi.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
