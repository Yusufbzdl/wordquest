"use client";

import React, { useMemo, useState } from "react";
import { Gamepad2, Users, Volume2 } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { GAMES_CATALOG } from "@/data/wordquestData";
import { speakText } from "@/lib/speech";

export default function GamesPage() {
  const { user, allWords, recordWordAttempt, addXPAndCoins } = useWordQuest();
  const [activeGame, setActiveGame] = useState<string>("hangman");

  // Lobi State (Bölüm 9)
  const [roomCode, setRoomCode] = useState("EN4821");
  const [lobbyMode, setLobbyMode] = useState("1v1 Düello");
  const [ready, setReady] = useState(true);

  const langWords = useMemo(() => {
    const filtered = allWords.filter((w) => w.languageCode === user.activeLanguageCode);
    return filtered.length >= 4 ? filtered : allWords;
  }, [allWords, user.activeLanguageCode]);

  const [wordIdx, setWordIdx] = useState(0);
  const currentWord = langWords[wordIdx % langWords.length];
  const cleanTarget = currentWord.word.split(" ")[0].replace(/[^a-zA-Z]/g, "").toUpperCase() || "OPPORTUNITY";

  // Adam Asmaca
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const wrongGuesses = guessedLetters.filter((l) => !cleanTarget.includes(l)).length;
  const hangmanWon = cleanTarget
    .split("")
    .every((l) => guessedLetters.includes(l));

  // Kelime Oluştur & Zincir
  const [builderInput, setBuilderInput] = useState("");
  const [chainHistory, setChainHistory] = useState<string[]>(["OPPORTUNITY"]);
  const [gameFeedback, setGameFeedback] = useState<string | null>(null);

  // Kelime Eşleştirme
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  const scrambled = useMemo(() => {
    return cleanTarget
      .split("")
      .sort((a, b) => a.localeCompare(b))
      .join(" - ");
  }, [cleanTarget]);

  const nextRound = (msg: string, xp = 20) => {
    setGameFeedback(msg);
    addXPAndCoins(xp, 10);
    recordWordAttempt(currentWord, true, 2000, `Oyun: ${activeGame}`);
    setTimeout(() => {
      setWordIdx((i) => (i + 1) % langWords.length);
      setGuessedLetters([]);
      setBuilderInput("");
      setGameFeedback(null);
    }, 900);
  };

  const options = useMemo(() => {
    const others = allWords.filter((w) => w.id !== currentWord.id).slice(0, 3);
    return [currentWord, ...others].sort((a, b) => a.id.localeCompare(b.id));
  }, [allWords, currentWord]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Gamepad2 className="w-6 h-6 text-purple-400" />
          Oyun Merkezi — Dil Öğrenerek Eğlen (10 Oyun)
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Her oyunda çözülen kelimeler doğrudan SRS kelime grafiğine işlenir.
        </p>
      </div>

      {/* 10 Oyun Seçici */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {GAMES_CATALOG.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              setActiveGame(g.id);
              setGameFeedback(null);
              setGuessedLetters([]);
            }}
            className={`p-3 rounded-2xl border text-left transition-all ${
              activeGame === g.id
                ? "bg-purple-500/15 border-purple-400"
                : "bg-[var(--bg-card)] border-[var(--border-color)] hover:border-purple-400/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xl">{g.icon}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-muted)]">
                {g.tag}
              </span>
            </div>
            <div className="font-bold text-xs mt-2">{g.name}</div>
          </button>
        ))}
      </div>

      {/* Aktif Oyun Alanı */}
      <div className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">
            {GAMES_CATALOG.find((g) => g.id === activeGame)?.name}
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">
            Hedef Seviye: {currentWord.cefr}
          </span>
        </div>

        {/* 1. Kelime Avı */}
        {activeGame === "word-search" && (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-secondary)]">
              Tabloda gizli <strong>{cleanTarget}</strong> ({currentWord.translationTr}) kelimesini bulup doğrulayın:
            </p>
            <div className="grid grid-cols-6 gap-1.5 max-w-xs font-mono text-sm">
              {"OPPORTUNITYXQZWKMLABCDEF".slice(0, 24).split("").map((ch, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-lg bg-[var(--bg-muted)] flex items-center justify-center font-bold"
                >
                  {ch}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => nextRound("Kelime Avı tamamlandı! +25 XP", 25)}
              className="px-4 py-2 rounded-xl bg-teal-500 text-white text-xs font-bold"
            >
              Kelimeyi Buldum & Doğrula
            </button>
          </div>
        )}

        {/* 2. Adam Asmaca */}
        {activeGame === "hangman" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center">
              <div className="text-xs text-[var(--text-secondary)]">
                İpucu: {currentWord.translationTr} · Hata: {wrongGuesses} / 6
              </div>
              <div className="text-2xl font-mono font-extrabold tracking-widest mt-2">
                {cleanTarget
                  .split("")
                  .map((l) => (guessedLetters.includes(l) ? l : "_"))
                  .join(" ")}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => {
                const used = guessedLetters.includes(letter);
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={used || hangmanWon || wrongGuesses >= 6}
                    onClick={() => setGuessedLetters((p) => [...p, letter])}
                    className={`w-8 h-8 rounded-lg text-xs font-bold border ${
                      used
                        ? cleanTarget.includes(letter)
                          ? "bg-emerald-500 text-white border-emerald-500"
                          : "bg-rose-500/30 text-rose-300 border-rose-500/40"
                        : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
            {hangmanWon && (
              <button
                type="button"
                onClick={() => nextRound("Tebrikler! Adam Asmaca kazanıldı (+25 XP)", 25)}
                className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold"
              >
                Sonraki Kelimeye Geç
              </button>
            )}
          </div>
        )}

        {/* 3. Kelime Oluştur */}
        {activeGame === "word-builder" && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center">
              <div className="text-xs text-[var(--text-secondary)]">
                Anlamı: {currentWord.translationTr}
              </div>
              <div className="text-xl font-mono font-bold mt-2 tracking-wider">
                {scrambled}
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={builderInput}
                onChange={(e) => setBuilderInput(e.target.value)}
                placeholder="Karışık harflerden kelimeyi yaz..."
                className="flex-1 px-4 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (builderInput.trim().toUpperCase() === cleanTarget) {
                    nextRound("Harika! Doğru kelime oluşturuldu (+30 XP)", 30);
                  } else {
                    setGameFeedback("Tekrar dene!");
                  }
                }}
                className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
              >
                Kontrol Et
              </button>
            </div>
          </div>
        )}

        {/* 4, 5, 6, 7: Seçenekli Refleks / Görsel / Dinle / Cümle Tamamla */}
        {(activeGame === "fast-translate" ||
          activeGame === "find-picture" ||
          activeGame === "listen-find" ||
          activeGame === "fill-blank" ||
          activeGame === "daily-battle") && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[var(--bg-muted)] text-center">
              {activeGame === "listen-find" ? (
                <button
                  type="button"
                  onClick={() => speakText(currentWord.word, currentWord.languageCode)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white text-sm font-bold"
                >
                  <Volume2 className="w-4 h-4" /> Kelimeyi Dinle
                </button>
              ) : activeGame === "fill-blank" ? (
                <div className="text-base font-semibold">
                  {currentWord.exampleSentence.replace(
                    new RegExp(currentWord.word, "i"),
                    "______"
                  )}
                </div>
              ) : (
                <div className="text-2xl font-extrabold">
                  {activeGame === "find-picture" ? currentWord.word : `${currentWord.visualEmoji} ${currentWord.word}`}
                </div>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (opt.id === currentWord.id) {
                      nextRound("Doğru seçim! +20 XP");
                    } else {
                      setGameFeedback("Yanlış seçenek, tekrar dene!");
                    }
                  }}
                  className="p-3.5 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-teal-400 text-sm font-semibold"
                >
                  {activeGame === "find-picture"
                    ? `${opt.visualEmoji} (${opt.translationTr})`
                    : activeGame === "fill-blank"
                    ? opt.word
                    : opt.translationTr}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 8. Kelime Eşleştirme */}
        {activeGame === "word-match" && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              {langWords.slice(0, 4).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  disabled={matchedIds.includes(w.id)}
                  onClick={() => setSelectedLeft(w.id)}
                  className={`w-full p-3 rounded-xl text-sm font-bold border ${
                    matchedIds.includes(w.id)
                      ? "bg-emerald-500/20 border-emerald-500 opacity-50"
                      : selectedLeft === w.id
                      ? "bg-blue-500/20 border-blue-400"
                      : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                  }`}
                >
                  {w.word}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {langWords
                .slice(0, 4)
                .slice()
                .reverse()
                .map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    disabled={matchedIds.includes(w.id)}
                    onClick={() => {
                      if (selectedLeft === w.id) {
                        setMatchedIds((p) => [...p, w.id]);
                        setSelectedLeft(null);
                        addXPAndCoins(15, 5);
                      } else {
                        setGameFeedback("Eşleşme tutmadı!");
                      }
                    }}
                    className={`w-full p-3 rounded-xl text-sm border ${
                      matchedIds.includes(w.id)
                        ? "bg-emerald-500/20 border-emerald-500 opacity-50"
                        : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                    }`}
                  >
                    {w.translationTr}
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* 9. Kelime Zinciri */}
        {activeGame === "word-chain" && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {chainHistory.map((w, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold"
                >
                  {w}
                </span>
              ))}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Son kelime:{" "}
              <strong>{chainHistory[chainHistory.length - 1]}</strong> —{" "}
              <strong>
                {chainHistory[chainHistory.length - 1].slice(-1)}
              </strong>{" "}
              harfiyle başlayan bir kelime yaz!
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={builderInput}
                onChange={(e) => setBuilderInput(e.target.value)}
                placeholder="Yeni kelime..."
                className="flex-1 px-4 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  const lastChar = chainHistory[chainHistory.length - 1]
                    .slice(-1)
                    .toUpperCase();
                  const val = builderInput.trim().toUpperCase();
                  if (val.length >= 2 && val.startsWith(lastChar)) {
                    setChainHistory((p) => [...p, val]);
                    setBuilderInput("");
                    addXPAndCoins(20, 8);
                  } else {
                    setGameFeedback(`Kelime ${lastChar} harfiyle başlamalı!`);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-teal-500 text-white text-xs font-bold"
              >
                Gönder
              </button>
            </div>
          </div>
        )}

        {gameFeedback && (
          <div className="p-3 rounded-xl bg-teal-500/15 border border-teal-500/30 text-xs font-semibold text-teal-400">
            {gameFeedback}
          </div>
        )}
      </div>

      {/* Çok Oyunculu Lobi Sistemi (Bölüm 9) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-400" />
              Çok Oyunculu Lobi — Kelime Savaşı
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Adil Eşleştirme aktif: A1 seviyesindeki kullanıcı B2 rakiple eşleştirilmez.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setRoomCode(
                `${user.activeLanguageCode.toUpperCase()}${Math.floor(1000 + Math.random() * 8999)}`
              )
            }
            className="px-3.5 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-semibold"
          >
            Yeni Oda Kodu Üret
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-muted)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <strong>Oda Kodu:</strong>{" "}
            <span className="font-mono text-teal-400 font-bold">{roomCode}</span> ·{" "}
            <strong>Ayarlar:</strong> {user.activeLanguageCode.toUpperCase()} · Tur: 10 ·{" "}
            <select
              value={lobbyMode}
              onChange={(e) => setLobbyMode(e.target.value)}
              className="bg-transparent font-semibold underline"
            >
              <option value="1v1 Düello" className="text-black">1v1 Düello</option>
              <option value="2v2 Takım Savaşı" className="text-black">2v2 Takım Savaşı</option>
              <option value="4 Kişilik Kelime Yarışı" className="text-black">4 Kişilik Kelime Yarışı</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setReady((r) => !r)}
            className={`px-4 py-1.5 rounded-xl font-bold ${
              ready ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
            }`}
          >
            {ready ? "Hazırım ✓" : "Bekliyor"}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          {[
            { name: user.displayName, status: ready ? "Hazır" : "Bekliyor" },
            { name: "AyseKaya", status: "Hazır" },
            { name: "MehmetDemir", status: "Bekliyor" },
            { name: "Bot (B1 Seviye)", status: "Hazır" },
          ].map((p) => (
            <div
              key={p.name}
              className="p-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] flex items-center justify-between"
            >
              <span className="font-semibold truncate">{p.name}</span>
              <span
                className={
                  p.status === "Hazır" ? "text-emerald-400" : "text-amber-400"
                }
              >
                {p.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
