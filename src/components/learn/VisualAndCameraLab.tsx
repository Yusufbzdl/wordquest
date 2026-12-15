"use client";

import React, { useMemo, useState } from "react";
import { Camera, Check, Eye, Sparkles } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { getWordMeaningInNative } from "@/lib/i18n";

const CAMERA_SCENES = [
  {
    id: "airport",
    title: "Havalimanı Terminali",
    items: [
      { label: "🛫 Departure Gate", word: "Departure", meaningTr: "Kalkış Kapısı", meaningEn: "Departure Gate" },
      { label: "🗺️ Travel Route", word: "Itinerary", meaningTr: "Seyahat Programı", meaningEn: "Itinerary" },
      { label: "🧳 Luggage", word: "Luggage", meaningTr: "Bagaj", meaningEn: "Luggage" },
    ],
  },
  {
    id: "cafe",
    title: "Kafe & Restoran",
    items: [
      { label: "☕ Hot Drink", word: "Beverage", meaningTr: "İçecek", meaningEn: "Beverage" },
      { label: "📜 Menu", word: "Menu", meaningTr: "Menü", meaningEn: "Menu" },
      { label: "🧾 Receipt", word: "Bill", meaningTr: "Hesap", meaningEn: "Bill" },
    ],
  },
];

export function VisualAndCameraLab() {
  const { user, allWords, recordWordAttempt, addXPAndCoins } = useWordQuest();
  const [mode, setMode] = useState<"modA" | "modB" | "camera">("modA");
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [scannedWord, setScannedWord] = useState<string | null>(null);

  const langWords = useMemo(() => {
    const f = allWords.filter((w) => w.languageCode === user.activeLanguageCode);
    return f.length >= 4 ? f : allWords;
  }, [allWords, user.activeLanguageCode]);

  const current = langWords[idx % langWords.length];
  const options = useMemo(() => {
    const others = langWords.filter((w) => w.id !== current.id).slice(0, 3);
    const pool = others.length >= 3 ? others : allWords.filter((w) => w.id !== current.id).slice(0, 3);
    return [current, ...pool.slice(0, 3)].sort((a, b) => a.word.localeCompare(b.word));
  }, [allWords, current, langWords]);

  const handlePick = (isOk: boolean) => {
    recordWordAttempt(current, isOk, 1800, `Görsel: ${mode}`);
    setFeedback(isOk ? "Doğru eşleştirme! (+15 XP)" : `Yanlış — Doğrusu: ${current.word}`);
    setTimeout(() => {
      setIdx((i) => (i + 1) % langWords.length);
      setFeedback(null);
    }, 800);
  };

  const scene = CAMERA_SCENES[sceneIdx % CAMERA_SCENES.length];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("modA")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
            mode === "modA"
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-[var(--bg-muted)] border-[var(--border-color)]"
          }`}
        >
          Mod A: Görselden Kelime Bul
        </button>
        <button
          type="button"
          onClick={() => setMode("modB")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
            mode === "modB"
              ? "bg-indigo-600 text-white border-indigo-600"
              : "bg-[var(--bg-muted)] border-[var(--border-color)]"
          }`}
        >
          Mod B: Kelimeden Görsel Bul
        </button>
        <button
          type="button"
          onClick={() => setMode("camera")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 ${
            mode === "camera"
              ? "bg-teal-500 text-white border-teal-500"
              : "bg-[var(--bg-muted)] border-[var(--border-color)]"
          }`}
        >
          <Camera className="w-3.5 h-3.5" /> Kamera ile Çeviri
        </button>
      </div>

      {mode !== "camera" ? (
        <div className="wq-card rounded-3xl p-6 space-y-5">
          <div className="p-6 rounded-2xl bg-[var(--bg-muted)] text-center">
            {mode === "modA" ? (
              <>
                <div className="text-6xl mb-2">{current.visualEmoji}</div>
                <div className="text-xs text-[var(--text-secondary)]">
                  <Eye className="w-3.5 h-3.5 inline mr-1" />
                  Bu görseli ifade eden kelimeyi seç ({current.cefr})
                </div>
              </>
            ) : (
              <>
                <div className="text-3xl font-black">{current.word}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">
                  {getWordMeaningInNative(current, user.uiLanguage)}
                </div>
              </>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id === current.id)}
                className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-indigo-400 font-bold text-sm"
              >
                {mode === "modA"
                  ? `${opt.word} (${getWordMeaningInNative(opt, user.uiLanguage)})`
                  : `${opt.visualEmoji} (${opt.categories[0] ?? opt.cefr})`}
              </button>
            ))}
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-teal-500/15 text-teal-400 text-xs font-bold">
              {feedback}
            </div>
          )}
        </div>
      ) : (
        <div className="wq-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-bold text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-400" />
                Kamera ile Nesne & Tabela Tarama ({scene.title})
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Gerçek dünya sahnesindeki nesnelere dokunarak anında çevirisini öğren ve XP kazan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSceneIdx((i) => i + 1);
                setScannedWord(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] text-xs font-bold"
            >
              Sahne Değiştir
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {scene.items.map((item) => (
              <button
                key={item.word}
                type="button"
                onClick={() => {
                  setScannedWord(
                    `${item.word} → ${user.uiLanguage === "tr" ? item.meaningTr : item.meaningEn}`
                  );
                  addXPAndCoins(10, 5);
                }}
                className="p-5 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 text-left space-y-1"
              >
                <div className="text-lg font-bold">{item.label}</div>
                <div className="text-xs text-teal-400 font-semibold">
                  Taramak için dokun →
                </div>
              </button>
            ))}
          </div>

          {scannedWord && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-400 flex items-center gap-2">
              <Check className="w-4 h-4" /> Algılandı: {scannedWord} (+10 XP)
            </div>
          )}
        </div>
      )}
    </div>
  );
}
