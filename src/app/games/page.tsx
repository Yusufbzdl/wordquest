"use client";

import React, { useEffect, useMemo, useState } from "react";
import { hasRealTranslation } from "@/lib/translate";
import {
  CheckCircle2,
  Clock,
  Gamepad2,
  Heart,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  Volume2,
} from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { GAMES_CATALOG } from "@/data/wordquestData";
import { speakText } from "@/lib/speech";
import { getWordMeaningInNative, UI_STRINGS } from "@/lib/i18n";
import { CEFRLevel, WordItem } from "@/types/wordquest";

const AI_CHAIN_VOCAB = [
  "APPLE", "ANT", "ART", "AIR", "ANIMAL",
  "BOOK", "BIRD", "BLUE", "BRIDGE", "BREAD",
  "CLOUD", "CHAIR", "CITY", "COFFEE", "CHANGE",
  "DREAM", "DOOR", "DANCE", "DESERT", "DESIGN",
  "EAGLE", "EARTH", "ENERGY", "ELEPHANT", "EXAM",
  "FUTURE", "FRIEND", "FOREST", "FLIGHT", "FLOWER",
  "GARDEN", "GLOBAL", "GOLD", "GUITAR", "GROWTH",
  "HOPE", "HOUSE", "HEART", "HORSE", "HISTORY",
  "ISLAND", "IDEA", "IMAGE", "JOURNEY", "JOY",
  "KEY", "KING", "KITCHEN", "KNOWLEDGE", "KIND",
  "LANGUAGE", "LIGHT", "LAKE", "LEADER", "LEARN",
  "MUSIC", "MOUNTAIN", "MARKET", "MEMORY", "MOON",
  "NATURE", "NETWORK", "NIGHT", "NOTE", "NORTH",
  "OCEAN", "ORANGE", "OFFICE", "OPPORTUNITY", "OPEN",
  "PLANET", "POWER", "PEACE", "PAPER", "PROJECT",
  "QUEST", "QUEEN", "QUIET", "QUICK", "QUESTION",
  "RIVER", "RAIN", "ROAD", "RESILIENT", "RESULT",
  "STAR", "SUN", "SCHOOL", "SCIENCE", "STORY",
  "TRAVEL", "TREE", "TIME", "TABLE", "TRAIN",
  "UMBRELLA", "UNIVERSE", "UNIT", "URBAN", "USEFUL",
  "VOICE", "VALLEY", "VICTORY", "VISION", "VISIT",
  "WATER", "WINDOW", "WORLD", "WORD", "WINTER",
  "YELLOW", "YEAR", "YOUTH", "YOGA", "ZEBRA", "ZONE",
];

function sanitizeTarget(w: WordItem): string {
  const base = w.word
    .split(" ")[0]
    .trim()
    .replace(/[^\p{L}\p{N}]/gu, "")
    .slice(0, 9);
  return base.length >= 2 ? base : "QUEST";
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed + 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface PlacedWord {
  word: string;
  cells: string[];
}

/**
 * 10x10 Kelime Avı Izgarası: Yatay, Dikey ve Çapraz yerleştirme + kesişim desteği
 */
function buildWordSearchGrid(words: string[], seed: number) {
  const size = 10;
  const grid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "")
  );
  const placed: PlacedWord[] = [];

  const dirs: [number, number][] = [
    [0, 1],  // Yatay (sağa)
    [1, 0],  // Dikey (aşağı)
    [1, 1],  // Çapraz (sağ-aşağı)
    [0, -1], // Ters yatay
  ];

  const cleanList = words
    .map((w) => w.slice(0, 9))
    .filter((w) => w.length >= 3)
    .slice(0, 4);

  cleanList.forEach((word, wIdx) => {
    const [dr, dc] = dirs[wIdx % dirs.length];
    let placedOk = false;

    for (let attempt = 0; attempt < 40 && !placedOk; attempt++) {
      const r0 = (wIdx * 3 + attempt * 7 + seed) % size;
      const c0 = (wIdx * 2 + attempt * 5 + seed) % size;
      const rEnd = r0 + dr * (word.length - 1);
      const cEnd = c0 + dc * (word.length - 1);
      if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;

      let canPlace = true;
      const cells: string[] = [];
      for (let i = 0; i < word.length; i++) {
        const r = r0 + dr * i;
        const c = c0 + dc * i;
        if (grid[r][c] !== "" && grid[r][c] !== word[i]) {
          canPlace = false;
          break;
        }
        cells.push(`${r}-${c}`);
      }

      if (canPlace) {
        for (let i = 0; i < word.length; i++) {
          const r = r0 + dr * i;
          const c = c0 + dc * i;
          grid[r][c] = word[i];
        }
        placed.push({ word, cells });
        placedOk = true;
      }
    }
  });

  const targetLetters = [...new Set(words.join("").replace(/\s/g, "").split(""))];
  const alphabet = targetLetters.length > 0
    ? targetLetters.every((ch) => /^[A-Z]$/i.test(ch))
      ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
      : targetLetters.join("")
    : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let s = seed + 31;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        s = (s * 9301 + 49297) % 233280;
        grid[r][c] = alphabet[s % alphabet.length];
      }
    }
  }
  return { grid, placed };
}

function getLineCells(startKey: string, endKey: string): string[] | null {
  const [r1, c1] = startKey.split("-").map(Number);
  const [r2, c2] = endKey.split("-").map(Number);
  const dr = r2 - r1;
  const dc = c2 - c1;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return [startKey];

  const isHorizontal = dr === 0;
  const isVertical = dc === 0;
  const isDiagonal = Math.abs(dr) === Math.abs(dc);
  if (!isHorizontal && !isVertical && !isDiagonal) return null;

  const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
  const stepC = dc === 0 ? 0 : dc / Math.abs(dc);
  const cells: string[] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push(`${r1 + stepR * i}-${c1 + stepC * i}`);
  }
  return cells;
}

export default function GamesPage() {
  const { user, allWords, recordWordAttempt, addXPAndCoins } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const [activeGame, setActiveGame] = useState<string>("word-search");
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel | "ALL">("ALL");
  const [score, setScore] = useState(0);
  const [roundSeed, setRoundSeed] = useState(1);

  const langWords = useMemo(() => {
    // Yalnızca üstte seçilen aktif dilin gerçek çevirisi olan kelimeleri
    const byLangAll = allWords.filter((w) => w.languageCode === user.activeLanguageCode);
    const translated = byLangAll.filter((w) => hasRealTranslation(w));
    const byLang = translated.length > 0 ? translated : byLangAll;
    if (selectedLevel === "ALL") return byLang;
    const byLevel = byLang.filter((w) => w.cefr === selectedLevel);
    return byLevel.length > 0 ? byLevel : byLang;
  }, [allWords, selectedLevel, user.activeLanguageCode]);

  const [wordIdx, setWordIdx] = useState(0);
  const currentWord =
    langWords.length > 0
      ? langWords[wordIdx % langWords.length]
      : allWords[wordIdx % Math.max(1, allWords.length)];
  const cleanTarget = sanitizeTarget(currentWord);

  // 1. Kelime Avı State (Başlangıç -> Bitiş çizgisi veya sürükleme)
  const searchTargets = useMemo(
    () =>
      langWords
        .slice(0, 4)
        .map((w) => sanitizeTarget(w)),
    [langWords]
  );
  const { grid: wsGrid, placed: wsPlaced } = useMemo(
    () => buildWordSearchGrid(searchTargets, roundSeed),
    [searchTargets, roundSeed]
  );
  const [wsStartCell, setWsStartCell] = useState<string | null>(null);
  const [wsPreviewCells, setWsPreviewCells] = useState<string[]>([]);
  const [foundSearchWords, setFoundSearchWords] = useState<string[]>([]);

  // 2. Adam Asmaca State (6 hak + ipucu + klavye)
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [hintUsed, setHintUsed] = useState(false);
  const wrongGuesses = guessedLetters.filter((l) => !cleanTarget.includes(l)).length;
  const hangmanWon = cleanTarget.split("").every((l) => guessedLetters.includes(l));
  const hangmanLost = wrongGuesses >= 6;

  // 3. Kelime Oluştur (Karo ekle/çıkar)
  const scrambledLetters = useMemo(() => {
    const chars = cleanTarget.split("").map((ch, idx) => ({ id: `${idx}_${ch}`, ch }));
    return seededShuffle(chars, wordIdx + roundSeed + 5);
  }, [cleanTarget, wordIdx, roundSeed]);
  const [pickedTileIds, setPickedTileIds] = useState<string[]>([]);

  // 4 & 10. Zamanlı Refleks (15 sn + 3 can)
  const [timeLeft, setTimeLeft] = useState(15);
  const [combo, setCombo] = useState(0);
  const [hearts, setHearts] = useState(3);

  // 8. Kelime Eşleştirme (Hafıza Kartı Çevirme + Klasik Mod)
  const [matchSubMode, setMatchSubMode] = useState<"memory" | "columns">("memory");
  const matchSet = useMemo(() => langWords.slice(0, 4), [langWords]);
  const memoryCards = useMemo(() => {
    const pairs = matchSet.flatMap((w) => [
      { uid: `${w.id}_w`, pairId: w.id, label: w.word, kind: "word" as const },
      {
        uid: `${w.id}_m`,
        pairId: w.id,
        label: getWordMeaningInNative(w, user.uiLanguage),
        kind: "meaning" as const,
      },
    ]);
    return seededShuffle(pairs, roundSeed + 19);
  }, [matchSet, roundSeed, user.uiLanguage]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [memoryLocked, setMemoryLocked] = useState(false);
  const shuffledRightMatch = useMemo(
    () => seededShuffle(matchSet, roundSeed + 11),
    [matchSet, roundSeed]
  );
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // 9. Kelime Zinciri AI Düello (12 saniye tur süresi)
  const [chainHistory, setChainHistory] = useState<
    { word: string; by: "user" | "ai" }[]
  >([{ word: "OPPORTUNITY", by: "ai" }]);
  const [chainInput, setChainInput] = useState("");
  const [chainTimer, setChainTimer] = useState(12);
  const [chainOver, setChainOver] = useState<string | null>(null);

  // 11. Kelime Bağlantıları
  const synonymOptions = useMemo(() => {
    const correct =
      currentWord.synonyms?.find((value) => value.trim().length > 2) ??
      getWordMeaningInNative(currentWord, user.uiLanguage);
    const candidates = [
      ...langWords.flatMap((word) => word.synonyms ?? []),
      ...langWords.map((word) => getWordMeaningInNative(word, user.uiLanguage)),
    ].filter((value, index, values) =>
      value.trim().length > 1 &&
      value !== correct &&
      values.indexOf(value) === index
    );
    return seededShuffle([correct, ...candidates.slice(0, 3)], wordIdx + roundSeed);
  }, [currentWord, langWords, roundSeed, user.uiLanguage, wordIdx]);
  const synonymAnswer =
    currentWord.synonyms?.find((value) => value.trim().length > 2) ??
    getWordMeaningInNative(currentWord, user.uiLanguage);

  // 12. Cümle Kur
  const sentenceTokens = useMemo(() => {
    const normalized = (currentWord.exampleSentence || currentWord.word)
      .replace(/[.!?]+$/g, "")
      .trim();
    const tokens = normalized.split(/\s+/).filter(Boolean);
    return seededShuffle(
      tokens.map((word, index) => ({ id: `${roundSeed}_${index}`, word })),
      wordIdx + roundSeed + 7
    );
  }, [currentWord, roundSeed, wordIdx]);
  const [pickedSentenceIds, setPickedSentenceIds] = useState<string[]>([]);

  // Lobi State
  const [roomCode, setRoomCode] = useState("EN4821");
  const [lobbyMode, setLobbyMode] = useState("1v1 Düello");
  const [ready, setReady] = useState(true);
  const [lobbySimResult, setLobbySimResult] = useState<string | null>(null);

  const [gameFeedback, setGameFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const advanceRound = (msg: string, xp = 20) => {
    setGameFeedback({ type: "ok", text: msg });
    setScore((s) => s + xp);
    addXPAndCoins(xp, Math.max(5, Math.round(xp / 2)));
    recordWordAttempt(currentWord, true, 1900, `Oyun: ${activeGame}`);
    setTimeout(() => {
      setWordIdx((i) => (i + 1) % langWords.length);
      setRoundSeed((r) => r + 1);
      setGuessedLetters([]);
      setHintUsed(false);
      setPickedTileIds([]);
      setTimeLeft(15);
      setGameFeedback(null);
    }, 850);
  };

  // Physical Keyboard for Hangman
  useEffect(() => {
    if (activeGame !== "hangman" || hangmanWon || hangmanLost) return;
    const onKey = (e: KeyboardEvent) => {
      const ch = e.key.toUpperCase();
      if (/^\p{L}$/u.test(ch) && !guessedLetters.includes(ch)) {
        setGuessedLetters((p) => [...p, ch]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeGame, guessedLetters, hangmanLost, hangmanWon]);

  // Reflex Countdown Timer
  useEffect(() => {
    if (activeGame !== "fast-translate" && activeGame !== "daily-battle") return;
    if (hearts <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((sec) => {
        if (sec <= 1) {
          setCombo(0);
          setHearts((h) => Math.max(0, h - 1));
          setWordIdx((i) => (i + 1) % langWords.length);
          setRoundSeed((r) => r + 1);
          setGameFeedback({ type: "err", text: "Süre doldu! -1 ❤️" });
          return 15;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeGame, hearts, langWords.length]);

  // Word Chain 12-second turn timer
  useEffect(() => {
    if (activeGame !== "word-chain" || chainOver) return;
    const timer = setInterval(() => {
      setChainTimer((sec) => {
        if (sec <= 1) {
          setChainOver("Süre doldu! AI rakip bu turu kazandı.");
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeGame, chainOver]);

  const options = useMemo(() => {
    const others = langWords.filter((w) => w.id !== currentWord.id).slice(0, 3);
    const fallback = allWords.filter((w) => w.id !== currentWord.id).slice(0, 3);
    const pool = others.length >= 3 ? others : fallback;
    return seededShuffle([currentWord, ...pool.slice(0, 3)], wordIdx + roundSeed);
  }, [allWords, currentWord, langWords, roundSeed, wordIdx]);

  const handleWordSearchCellClick = (cellKey: string) => {
    if (!wsStartCell) {
      setWsStartCell(cellKey);
      setWsPreviewCells([cellKey]);
      return;
    }

    const line = getLineCells(wsStartCell, cellKey);
    setWsStartCell(null);
    setWsPreviewCells([]);

    if (!line || line.length < 2) {
      setGameFeedback({
        type: "err",
        text: "Yatay, dikey veya çapraz düz bir çizgi seçin (başlangıç + bitiş hücresi).",
      });
      return;
    }

    const formed = line
      .map((k) => {
        const [r, c] = k.split("-").map(Number);
        return wsGrid[r]?.[c] ?? "";
      })
      .join("");
    const reversed = formed.split("").reverse().join("");

    const matched = wsPlaced.find(
      (p) =>
        !foundSearchWords.includes(p.word) &&
        (p.word === formed || p.word === reversed)
    );

    if (matched) {
      const nextFound = [...foundSearchWords, matched.word];
      setFoundSearchWords(nextFound);
      addXPAndCoins(25, 10);
      setScore((s) => s + 25);
      setGameFeedback({
        type: "ok",
        text: `"${matched.word}" bulundu! (+25 XP)`,
      });
      if (nextFound.length === wsPlaced.length) {
        setTimeout(() => {
          setFoundSearchWords([]);
          setRoundSeed((r) => r + 1);
          setGameFeedback({
            type: "ok",
            text: "Tüm kelimeler bulundu! Yeni 10×10 tablo hazır.",
          });
        }, 1000);
      }
    } else {
      setGameFeedback({
        type: "err",
        text: `"${formed}" hedef listede yok.`,
      });
    }
  };

  const handleMemoryCardClick = (uid: string, pairId: string) => {
    if (memoryLocked || matchedIds.includes(pairId) || flippedUids.includes(uid)) {
      return;
    }
    const nextFlipped = [...flippedUids, uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemoryLocked(true);
      const firstCard = memoryCards.find((c) => c.uid === nextFlipped[0]);
      const secondCard = memoryCards.find((c) => c.uid === nextFlipped[1]);
      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        const nextMatched = [...matchedIds, firstCard.pairId];
        setMatchedIds(nextMatched);
        setFlippedUids([]);
        setMemoryLocked(false);
        addXPAndCoins(20, 8);
        setScore((s) => s + 20);
        if (nextMatched.length === matchSet.length) {
          setGameFeedback({
            type: "ok",
            text: "Tüm hafıza çiftleri eşleştirildi! (+30 Bonus XP)",
          });
          addXPAndCoins(30, 15);
        }
      } else {
        setTimeout(() => {
          setFlippedUids([]);
          setMemoryLocked(false);
        }, 700);
      }
    }
  };

  const builtWord = pickedTileIds
    .map((id) => scrambledLetters.find((tile) => tile.id === id)?.ch ?? "")
    .join("");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-purple-400" />
            {t.gamesCenterTitle}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            {t.gamesCenterDesc}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-1">
            {(["ALL", "A1", "A2", "B1", "B2", "C1", "C2"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl);
                  setWordIdx(0);
                  setRoundSeed((r) => r + 1);
                  setGuessedLetters([]);
                  setHintUsed(false);
                  setPickedTileIds([]);
                  setFoundSearchWords([]);
                  setMatchedIds([]);
                  setFlippedUids([]);
                  setGameFeedback(null);
                  setPickedSentenceIds([]);
                  setChainHistory([{ word: sanitizeTarget(langWords[0] ?? currentWord), by: "ai" }]);
                  setChainTimer(12);
                  setChainOver(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLevel === lvl
                    ? "bg-indigo-600 text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {lvl === "ALL" ? (user.uiLanguage === "tr" ? "Tümü" : "All") : lvl}
              </button>
            ))}
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-xs font-bold text-purple-400">
            {t.sessionScore}: {score} XP
          </div>
          {combo > 1 && (
            <div className="px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-xs font-bold text-amber-400">
              🔥 {combo}x
            </div>
          )}
        </div>
      </div>

      {/* 10 Oyun Seçici */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
        {GAMES_CATALOG.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              setActiveGame(g.id);
              setGameFeedback(null);
              setGuessedLetters([]);
              setHintUsed(false);
              setPickedTileIds([]);
              setTimeLeft(15);
              setHearts(3);
              setWsStartCell(null);
              setWsPreviewCells([]);
              setChainTimer(12);
              setChainOver(null);
              setPickedSentenceIds([]);
              setMatchedIds([]);
              setFlippedUids([]);
              setChainHistory([{ word: sanitizeTarget(langWords[0] ?? currentWord), by: "ai" }]);
              setChainInput("");
            }}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              activeGame === g.id
                ? "bg-gradient-to-br from-purple-500/20 to-indigo-500/15 border-purple-400 shadow-md"
                : "wq-card hover:border-purple-400/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">{g.icon}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-muted)] font-semibold">
                {g.tag}
              </span>
            </div>
            <div className="font-bold text-xs mt-2">{g.name}</div>
          </button>
        ))}
      </div>

      {/* Aktif Oyun Alanı */}
      <div className="wq-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-color)]">
          <div>
            <h2 className="font-extrabold text-lg">
              {GAMES_CATALOG.find((g) => g.id === activeGame)?.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {GAMES_CATALOG.find((g) => g.id === activeGame)?.desc}
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-teal-500/15 text-teal-500 font-bold">
            {currentWord.cefr}
          </span>
        </div>

        {/* 1. Kurallara Uygun 10x10 Çizgi Seçimli Kelime Avı */}
        {activeGame === "word-search" && (
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <div className="grid grid-cols-10 gap-1 max-w-md">
              {wsGrid.map((row, rIdx) =>
                row.map((ch, cIdx) => {
                  const key = `${rIdx}-${cIdx}`;
                  const isFound = wsPlaced.some(
                    (p) => foundSearchWords.includes(p.word) && p.cells.includes(key)
                  );
                  const isSel = wsPreviewCells.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onMouseEnter={() => {
                        if (wsStartCell) {
                          const line = getLineCells(wsStartCell, key);
                          if (line) setWsPreviewCells(line);
                        }
                      }}
                      onClick={() => handleWordSearchCellClick(key)}
                      className={`aspect-square rounded-lg font-mono text-xs sm:text-sm font-extrabold transition-all border ${
                        isFound
                          ? "bg-emerald-500 text-white border-emerald-400"
                          : isSel
                          ? "bg-indigo-500 text-white border-indigo-400"
                          : "bg-[var(--bg-muted)] border-[var(--border-color)] hover:border-indigo-400"
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })
              )}
            </div>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs">
                <strong>Nasıl Oynanır:</strong> Kelimenin <strong>ilk harfine</strong> tıkla, ardından yatay, dikey veya çapraz doğrultudaki <strong>son harfine</strong> tıkla.
              </div>
              <div className="space-y-2">
                {wsPlaced.map((p) => {
                  const done = foundSearchWords.includes(p.word);
                  const matched = langWords.find(
                    (w) => sanitizeTarget(w) === p.word
                  );
                  const meaning = matched
                    ? getWordMeaningInNative(matched, user.uiLanguage)
                    : "";
                  return (
                    <div
                      key={p.word}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                        done
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500"
                          : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                      }`}
                    >
                      <div className={done ? "line-through" : ""}>
                        <div className="font-extrabold tracking-wide">
                          {matched?.visualEmoji ? `${matched.visualEmoji} ` : ""}
                          {p.word}
                        </div>
                        {meaning && (
                          <div className="text-[11px] font-medium text-[var(--text-secondary)] mt-0.5">
                            {meaning}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {matched && (
                          <button
                            type="button"
                            onClick={() =>
                              speakText(matched.word, matched.languageCode, 0.9)
                            }
                            className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25"
                            title="Telaffuzu dinle"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {done && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextTarget = wsPlaced.find(
                      (p) => !foundSearchWords.includes(p.word)
                    );
                    if (nextTarget && nextTarget.cells[0]) {
                      setWsStartCell(nextTarget.cells[0]);
                      setWsPreviewCells([nextTarget.cells[0]]);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/25"
                >
                  <Lightbulb className="w-3.5 h-3.5" /> İlk Harfi Göster
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWsStartCell(null);
                    setWsPreviewCells([]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Seçimi İptal Et
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Kurallara Uygun SVG Adam Asmaca + İpucu + Klavye */}
        {activeGame === "hangman" && (
          <div className="grid md:grid-cols-3 gap-6 items-center">
            <div className="flex justify-center p-4 rounded-2xl bg-[var(--bg-muted)]">
              <svg viewBox="0 0 120 120" className="w-36 h-36 stroke-current text-indigo-400" fill="none" strokeWidth="3">
                <line x1="15" y1="110" x2="85" y2="110" />
                <line x1="35" y1="110" x2="35" y2="15" />
                <line x1="35" y1="15" x2="80" y2="15" />
                <line x1="80" y1="15" x2="80" y2="30" />
                {wrongGuesses >= 1 && <circle cx="80" cy="40" r="10" className="text-rose-400" />}
                {wrongGuesses >= 2 && <line x1="80" y1="50" x2="80" y2="80" className="text-rose-400" />}
                {wrongGuesses >= 3 && <line x1="80" y1="58" x2="65" y2="70" className="text-rose-400" />}
                {wrongGuesses >= 4 && <line x1="80" y1="58" x2="95" y2="70" className="text-rose-400" />}
                {wrongGuesses >= 5 && <line x1="80" y1="80" x2="68" y2="98" className="text-rose-400" />}
                {wrongGuesses >= 6 && <line x1="80" y1="80" x2="92" y2="98" className="text-rose-400" />}
              </svg>
            </div>
            <div className="md:col-span-2 space-y-4">
              <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center relative">
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.hintLabel}: <strong>{getWordMeaningInNative(currentWord, user.uiLanguage)}</strong> · Kalan Hak: {6 - wrongGuesses}
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-black tracking-widest mt-2">
                  {cleanTarget
                    .split("")
                    .map((l) => (guessedLetters.includes(l) || hangmanLost ? l : "_"))
                    .join(" ")}
                </div>
                <button
                  type="button"
                  disabled={hintUsed || hangmanWon || hangmanLost}
                  onClick={() => {
                    const hidden = cleanTarget
                      .split("")
                      .find((l) => !guessedLetters.includes(l));
                    if (hidden) {
                      setGuessedLetters((p) => [...p, hidden]);
                      setHintUsed(true);
                    }
                  }}
                  className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-bold disabled:opacity-40"
                >
                  <Lightbulb className="w-3.5 h-3.5" /> Harf İpucu Aç
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {[...new Set([...cleanTarget.toUpperCase().split(""), ...("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""))])].map((letter) => {
                  const used = guessedLetters.includes(letter);
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={used || hangmanWon || hangmanLost}
                      onClick={() => setGuessedLetters((p) => [...p, letter])}
                      className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all ${
                        used
                          ? cleanTarget.includes(letter)
                            ? "bg-emerald-500 text-white border-emerald-500"
                            : "bg-rose-500/25 text-rose-400 border-rose-500/40"
                          : "bg-[var(--bg-muted)] border-[var(--border-color)] hover:border-indigo-400"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
              {(hangmanWon || hangmanLost) && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-muted)]">
                  <span className={`text-xs font-bold ${hangmanWon ? "text-emerald-400" : "text-rose-400"}`}>
                    {hangmanWon
                      ? "Tebrikler, kelimeyi buldun!"
                      : `Hak bitti! Doğru kelime: ${cleanTarget}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (hangmanWon) {
                        advanceRound("Adam Asmaca kazanıldı! (+25 XP)", 25);
                      } else {
                        setGuessedLetters([]);
                        setHintUsed(false);
                        setWordIdx((i) => (i + 1) % langWords.length);
                      }
                    }}
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                  >
                    Sonraki Kelime
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Kelime Oluştur (Herhangi bir harfe tıklayarak geri çıkarma destekli) */}
        {activeGame === "word-builder" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center">
              <div className="text-xs text-[var(--text-secondary)]">
                {t.hintLabel}: <strong>{getWordMeaningInNative(currentWord, user.uiLanguage)}</strong> ({cleanTarget.length} harf)
              </div>
              <div className="min-h-[44px] mt-3 flex items-center justify-center gap-1.5 flex-wrap">
                {pickedTileIds.length > 0 ? (
                  pickedTileIds.map((id) => {
                    const ch = scrambledLetters.find((x) => x.id === id)?.ch ?? "";
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          setPickedTileIds((p) => p.filter((x) => x !== id))
                        }
                        title="Çıkarmak için tıkla"
                        className="w-9 h-9 rounded-xl bg-purple-600 text-white font-mono font-extrabold flex items-center justify-center shadow hover:bg-rose-500 transition-colors"
                      >
                        {ch}
                      </button>
                    );
                  })
                ) : (
                  <span className="text-xs text-[var(--text-secondary)]">
                    Aşağıdaki harf karolarına sırayla tıkla (çıkarmak için üsttekine tıkla)
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              {scrambledLetters.map((tile) => {
                const picked = pickedTileIds.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={picked}
                    onClick={() => setPickedTileIds((p) => [...p, tile.id])}
                    className={`w-10 h-10 rounded-xl font-mono font-extrabold border transition-all ${
                      picked
                        ? "opacity-25 bg-[var(--bg-muted)] border-[var(--border-color)]"
                        : "bg-[var(--bg-muted)] border-purple-400/50 hover:bg-purple-500/20"
                    }`}
                  >
                    {tile.ch}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setPickedTileIds([])}
                className="px-4 py-2 rounded-xl bg-[var(--bg-muted)] text-xs font-semibold"
              >
                Temizle
              </button>
              <button
                type="button"
                onClick={() => {
                  if (builtWord === cleanTarget) {
                    const bonus = cleanTarget.length >= 7 ? 35 : 25;
                    advanceRound(`Harika! Doğru kelime (+${bonus} XP)`, bonus);
                  } else {
                    setGameFeedback({ type: "err", text: "Henüz doğru değil, harfleri düzenle." });
                  }
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold"
              >
                Doğrula
              </button>
            </div>
          </div>
        )}

        {/* 4, 5, 6, 7, 10: Canlı Sayaç + 3 Can Sistemli Refleks / Görsel / Dinleme / Boşluk */}
        {(activeGame === "fast-translate" ||
          activeGame === "find-picture" ||
          activeGame === "listen-find" ||
          activeGame === "fill-blank" ||
          activeGame === "daily-battle") && (
          <div className="space-y-4">
            {(activeGame === "fast-translate" || activeGame === "daily-battle") && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="flex items-center gap-1 text-amber-400">
                    <Clock className="w-3.5 h-3.5" /> {timeLeft} sn
                  </span>
                  <span className="flex items-center gap-1 text-rose-400">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <Heart
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < hearts ? "fill-rose-500 text-rose-500" : "text-slate-500"
                        }`}
                      />
                    ))}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-500"
                    style={{ width: `${(timeLeft / 15) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {hearts <= 0 &&
            (activeGame === "fast-translate" || activeGame === "daily-battle") ? (
              <div className="p-6 rounded-2xl bg-[var(--bg-muted)] text-center space-y-3">
                <div className="text-lg font-extrabold text-rose-400">
                  Oyun Bitti! Toplam Skor: {score} XP
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHearts(3);
                    setTimeLeft(15);
                    setCombo(0);
                    setGameFeedback(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  Yeniden Başla
                </button>
              </div>
            ) : (
              <>
                <div className="p-6 rounded-2xl bg-[var(--bg-muted)] text-center">
                  {activeGame === "listen-find" ? (
                    <button
                      type="button"
                      onClick={() => speakText(currentWord.word, currentWord.languageCode)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow"
                    >
                      <Volume2 className="w-4 h-4" /> Kelimeyi Dinle
                    </button>
                  ) : activeGame === "fill-blank" ? (
                    <div className="space-y-2">
                      <div className="text-base font-bold">
                        {currentWord.exampleSentence.replace(
                          new RegExp(currentWord.word, "i"),
                          "______"
                        )}
                      </div>
                      <div className="text-xs font-medium text-[var(--text-secondary)]">
                        💡 {user.uiLanguage === "tr" && currentWord.exampleTranslationTr
                          ? currentWord.exampleTranslationTr
                          : getWordMeaningInNative(currentWord, user.uiLanguage)}
                      </div>
                    </div>
                  ) : (
                    <div className="text-2xl font-black">
                      {activeGame === "find-picture"
                        ? currentWord.word
                        : `${currentWord.visualEmoji} ${currentWord.word}`}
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
                          setCombo((c) => c + 1);
                          advanceRound("Doğru yanıt! (+20 XP)", 20);
                        } else {
                          setCombo(0);
                          if (activeGame === "fast-translate" || activeGame === "daily-battle") {
                            setHearts((h) => Math.max(0, h - 1));
                          }
                          setGameFeedback({
                            type: "err",
                            text: "Yanlış seçenek!",
                          });
                        }
                      }}
                      className="p-3.5 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-indigo-400 text-sm font-bold transition-all"
                    >
                      {activeGame === "find-picture"
                        ? `${opt.visualEmoji} (${getWordMeaningInNative(opt, user.uiLanguage)})`
                        : activeGame === "fill-blank"
                        ? opt.word
                        : getWordMeaningInNative(opt, user.uiLanguage)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* 8. Kelime Eşleştirme (Hafıza Kartı Çevirme + Klasik 2 Sütun Modu) */}
        {activeGame === "word-match" && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMatchSubMode("memory");
                  setMatchedIds([]);
                  setFlippedUids([]);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  matchSubMode === "memory"
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                }`}
              >
                Hafıza Kartları (Memory Flip)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatchSubMode("columns");
                  setMatchedIds([]);
                  setSelectedLeft(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  matchSubMode === "columns"
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                }`}
              >
                Klasik 2 Sütun Eşleştirme
              </button>
            </div>

            {matchSubMode === "memory" ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {memoryCards.map((card) => {
                  const isMatched = matchedIds.includes(card.pairId);
                  const isFlipped = flippedUids.includes(card.uid) || isMatched;
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleMemoryCardClick(card.uid, card.pairId)}
                      className={`h-24 p-3 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center text-center transition-all ${
                        isMatched
                          ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                          : isFlipped
                          ? "bg-indigo-500/20 border-indigo-400"
                          : "bg-[var(--bg-muted)] border-[var(--border-color)] hover:border-indigo-400"
                      }`}
                    >
                      {isFlipped ? card.label : "❓"}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  {matchSet.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      disabled={matchedIds.includes(w.id)}
                      onClick={() => setSelectedLeft(w.id)}
                      className={`w-full p-3 rounded-xl text-sm font-bold border transition-all ${
                        matchedIds.includes(w.id)
                          ? "bg-emerald-500/20 border-emerald-500 opacity-50"
                          : selectedLeft === w.id
                          ? "bg-indigo-500/25 border-indigo-400"
                          : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                      }`}
                    >
                      {w.word}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  {shuffledRightMatch.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      disabled={matchedIds.includes(w.id)}
                      onClick={() => {
                        if (!selectedLeft) return;
                        if (selectedLeft === w.id) {
                          const nextMatched = [...matchedIds, w.id];
                          setMatchedIds(nextMatched);
                          setSelectedLeft(null);
                          addXPAndCoins(15, 5);
                          setScore((s) => s + 15);
                          if (nextMatched.length === matchSet.length) {
                            setGameFeedback({
                              type: "ok",
                              text: "Tüm çiftler eşleştirildi! (+30 Bonus XP)",
                            });
                            addXPAndCoins(30, 15);
                          }
                        } else {
                          setSelectedLeft(null);
                          setGameFeedback({ type: "err", text: "Eşleşme tutmadı!" });
                        }
                      }}
                      className={`w-full p-3 rounded-xl text-sm font-medium border transition-all ${
                        matchedIds.includes(w.id)
                          ? "bg-emerald-500/20 border-emerald-500 opacity-50"
                          : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                      }`}
                    >
                      {getWordMeaningInNative(w, user.uiLanguage)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {matchedIds.length === matchSet.length && (
              <button
                type="button"
                onClick={() => {
                  setMatchedIds([]);
                  setFlippedUids([]);
                  setRoundSeed((r) => r + 1);
                  setGameFeedback(null);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Yeni Eşleştirme Turu
              </button>
            )}
          </div>
        )}

        {/* 9. Kurallara Uygun Zamanlı Kelime Zinciri Düellosu */}
        {activeGame === "word-chain" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-amber-400">
                ⏱ Tur Süresi: {chainTimer} sn
              </span>
              <span>Zincir Uzunluğu: {chainHistory.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {chainHistory.map((item, i) => {
                const matched = allWords.find(
                  (w) => w.word.toLowerCase() === item.word.toLowerCase()
                );
                const meaning = matched
                  ? getWordMeaningInNative(matched, user.uiLanguage)
                  : "";
                return (
                  <span
                    key={i}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      item.by === "user"
                        ? "bg-teal-500/20 text-teal-400 border border-teal-500/30"
                        : "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                    }`}
                  >
                    {item.by === "ai" ? "🤖 " : "🧑 "}
                    {item.word}
                    {meaning ? ` (${meaning})` : ""}
                  </span>
                );
              })}
            </div>

            {chainOver ? (
              <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-between">
                <span className="text-xs font-bold text-rose-400">{chainOver}</span>
                <button
                  type="button"
                  onClick={() => {
                    setChainHistory([{ word: "OPPORTUNITY", by: "ai" }]);
                    setChainTimer(12);
                    setChainOver(null);
                    setGameFeedback(null);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  Yeni Düello Başlat
                </button>
              </div>
            ) : (
              <>
                <div className="text-xs text-[var(--text-secondary)]">
                  Son kelime: <strong>{chainHistory[chainHistory.length - 1].word}</strong> —{" "}
                  <strong className="text-teal-400">
                    {chainHistory[chainHistory.length - 1].word.slice(-1)}
                  </strong>{" "}
                  harfiyle başlayan yeni bir kelime yaz!
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const lastWord = chainHistory[chainHistory.length - 1].word;
                    const reqChar = lastWord.slice(-1).toUpperCase();
                    const val = chainInput.trim().toUpperCase().replace(/[^A-Z]/g, "");
                    if (val.length < 2 || !val.startsWith(reqChar)) {
                      setChainOver(`Kural ihlali! Kelime "${reqChar}" harfiyle başlamalıydı.`);
                      return;
                    }
                    if (chainHistory.some((h) => h.word === val)) {
                      setChainOver(`"${val}" daha önce kullanıldığı için elendin!`);
                      return;
                    }

                    const aiReqChar = val.slice(-1);
                    const languageReplyPool = langWords
                      .map((word) => sanitizeTarget(word))
                      .filter((word) => word !== val);
                    const aiReply =
                      languageReplyPool.find(
                        (w) =>
                          w.toUpperCase().startsWith(aiReqChar) &&
                          !chainHistory.some((h) => h.word.toUpperCase() === w.toUpperCase())
                      ) ??
                      AI_CHAIN_VOCAB.find(
                        (w) =>
                          w.startsWith(aiReqChar) &&
                          w !== val &&
                          !chainHistory.some((h) => h.word === w)
                      );

                    if (!aiReply) {
                      setChainHistory((p) => [...p, { word: val, by: "user" }]);
                      addXPAndCoins(50, 20);
                      setScore((s) => s + 50);
                      setChainOver("Tebrikler! AI rakip kelime bulamadı, düelloyu kazandın (+50 XP)!");
                      return;
                    }

                    setChainHistory((p) => [
                      ...p,
                      { word: val, by: "user" },
                      { word: aiReply, by: "ai" },
                    ]);
                    setChainInput("");
                    setChainTimer(12);
                    setScore((s) => s + 20);
                    addXPAndCoins(20, 8);
                    setGameFeedback({
                      type: "ok",
                      text: `AI "${aiReply}" dedi! Sıra sende (${aiReply.slice(-1)}).`,
                    });
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={chainInput}
                    onChange={(e) => setChainInput(e.target.value)}
                    placeholder="Yeni kelime yaz..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                  >
                    Hamle Yap
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {activeGame === "synonym-match" && (
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-[var(--bg-muted)] text-center">
              <div className="text-xs text-[var(--text-secondary)] mb-2">
                Bu kelimenin eş anlamlısını veya en yakın anlamını seç
              </div>
              <div className="text-2xl font-black">
                {currentWord.visualEmoji} {currentWord.word}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {synonymOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    if (option === synonymAnswer) {
                      advanceRound("Doğru eş anlamlı! (+20 XP)", 20);
                    } else {
                      setGameFeedback({ type: "err", text: "Bu seçenek doğru anlamı vermiyor." });
                    }
                  }}
                  className="p-3.5 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] hover:border-indigo-400 text-sm font-bold"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeGame === "sentence-builder" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[var(--bg-muted)]">
              <div className="text-xs text-[var(--text-secondary)] mb-3">
                Anlamlı cümleyi oluşturmak için kelimelere sırayla dokun
              </div>
              <div className="min-h-12 flex flex-wrap items-center gap-2">
                {pickedSentenceIds.map((id) => {
                  const token = sentenceTokens.find((item) => item.id === id);
                  return token ? (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        setPickedSentenceIds((picked) => picked.filter((pickedId) => pickedId !== id))
                      }
                      className="px-3 py-2 rounded-xl bg-purple-600 text-white text-sm font-bold"
                    >
                      {token.word}
                    </button>
                  ) : null;
                })}
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {sentenceTokens.map((token) => {
                const picked = pickedSentenceIds.includes(token.id);
                return (
                  <button
                    key={token.id}
                    type="button"
                    disabled={picked}
                    onClick={() =>
                      setPickedSentenceIds((picked) => [...picked, token.id])
                    }
                    className={`px-3 py-2 rounded-xl border text-sm font-bold ${
                      picked
                        ? "opacity-25 border-[var(--border-color)]"
                        : "bg-[var(--bg-muted)] border-indigo-400/40 hover:border-indigo-400"
                    }`}
                  >
                    {token.word}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setPickedSentenceIds([])}
                className="px-4 py-2 rounded-xl bg-[var(--bg-muted)] text-xs font-semibold"
              >
                Temizle
              </button>
              <button
                type="button"
                onClick={() => {
                  const built = pickedSentenceIds
                    .map((id) => sentenceTokens.find((token) => token.id === id)?.word)
                    .filter(Boolean)
                    .join(" ");
                  const target = (currentWord.exampleSentence || currentWord.word)
                    .replace(/[.!?]+$/g, "")
                    .trim();
                  if (built.toLocaleLowerCase() === target.toLocaleLowerCase()) {
                    advanceRound("Cümle doğru sıralandı! (+25 XP)", 25);
                  } else {
                    setGameFeedback({ type: "err", text: "Kelime sırası henüz doğru değil." });
                  }
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold"
              >
                Doğrula
              </button>
            </div>
          </div>
        )}

        {gameFeedback && (
          <div
            className={`p-3 rounded-xl text-xs font-bold border ${
              gameFeedback.type === "ok"
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/15 border-rose-500/30 text-rose-400"
            }`}
          >
            {gameFeedback.text}
          </div>
        )}
      </div>

      {/* Çok Oyunculu Lobi Sistemi */}
      <section className="wq-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-400" />
              {t.multiplayerTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {t.fairMatchDesc}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setRoomCode(
                  `${user.activeLanguageCode.toUpperCase()}${Math.floor(1000 + Math.random() * 8999)}`
                )
              }
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-semibold"
            >
              {t.newRoomCode}
            </button>
            <button
              type="button"
              onClick={() => {
                addXPAndCoins(45, 20);
                setLobbySimResult(
                  `${roomCode} · ${lobbyMode} — 1. ${user.displayName} (10/10 · +45 XP)`
                );
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> {t.startMatch}
            </button>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-muted)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <strong>{t.roomCodeLabel}:</strong>{" "}
            <span className="font-mono text-teal-400 font-bold">{roomCode}</span> ·{" "}
            <strong>{t.targetLangLabel}:</strong> {user.activeLanguageCode.toUpperCase()} ·{" "}
            <select
              value={lobbyMode}
              onChange={(e) => setLobbyMode(e.target.value)}
              className="bg-transparent font-bold underline"
            >
              <option value="1v1 Düello" className="text-black">1v1</option>
              <option value="2v2 Takım Savaşı" className="text-black">2v2</option>
              <option value="4 Kişilik Kelime Yarışı" className="text-black">4P</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setReady((r) => !r)}
            className={`px-4 py-1.5 rounded-xl font-bold ${
              ready ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
            }`}
          >
            {ready ? t.readyLabel : t.waitingLabel}
          </button>
        </div>

        {lobbySimResult && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-400 flex items-center gap-2">
            <Trophy className="w-4 h-4" /> {lobbySimResult}
          </div>
        )}
      </section>
    </div>
  );
}
