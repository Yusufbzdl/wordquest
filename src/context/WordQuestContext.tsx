"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AgeGroup,
  AssignmentItem,
  CosmeticItem,
  LearningGoal,
  SkillScores,
  ThemeMode,
  UILanguage,
  UserLanguageProfile,
  UserState,
  WordItem,
} from "@/types/wordquest";
import { DEFAULT_USER_STATE, WORD_BANK } from "@/data/wordquestData";
import {
  getPedagogicalMode,
  getRecommendedDailyGoal,
  updateWordSRS,
} from "@/lib/algorithms";

const STORAGE_KEY = "wordquest_state_v1";
const CUSTOM_WORDS_KEY = "wordquest_custom_words_v1";

interface WordQuestContextValue {
  user: UserState;
  allWords: WordItem[];
  activeLanguageProfile: UserLanguageProfile;
  hydrated: boolean;
  setTheme: (theme: ThemeMode) => void;
  setUILanguage: (lang: UILanguage) => void;
  setActiveLanguage: (code: string) => void;
  recordWordAttempt: (
    word: WordItem,
    isCorrect: boolean,
    responseMs: number,
    method: string,
    fromOnboarding?: boolean
  ) => void;
  addXPAndCoins: (xp: number, coins: number) => void;
  updateSkill: (skill: keyof SkillScores, delta: number) => void;
  toggleNotebook: (wordId: string) => void;
  completeOnboarding: (payload: {
    goal: LearningGoal;
    ageGroup: AgeGroup;
    selectedLanguages: string[];
    knownWordIds: string[];
    unsureWordIds: string[];
    unknownWordIds: string[];
  }) => void;
  buyCosmetic: (item: CosmeticItem) => boolean;
  equipCosmetic: (item: CosmeticItem) => void;
  toggleVacationMode: () => void;
  togglePremiumDemo: () => void;
  addAssignment: (assignment: AssignmentItem) => void;
  completeAssignmentProgress: (id: string, delta: number) => void;
  addCustomWords: (words: WordItem[]) => void;
  exportUserData: () => string;
  resetAllData: () => void;
}

const WordQuestContext = createContext<WordQuestContextValue | null>(null);

export function WordQuestProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserState>(DEFAULT_USER_STATE);
  const [customWords, setCustomWords] = useState<WordItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserState;
        setUser(parsed);
      }
      const rawCustom = localStorage.getItem(CUSTOM_WORDS_KEY);
      if (rawCustom) {
        setCustomWords(JSON.parse(rawCustom) as WordItem[]);
      }
    } catch {
      // Fallback to default
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore quota errors
    }
    const root = document.documentElement;
    if (user.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [user, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(customWords));
    } catch {
      // Ignore
    }
  }, [customWords, hydrated]);

  const allWords = useMemo(() => [...WORD_BANK, ...customWords], [customWords]);

  const activeLanguageProfile = useMemo(() => {
    return (
      user.languages.find((l) => l.languageCode === user.activeLanguageCode) ??
      user.languages[0] ?? {
        languageCode: "en",
        role: "primary" as const,
        xp: 0,
        skills: { reading: 30, listening: 30, writing: 30, speaking: 30, grammar: 30 },
        dailyGoalWords: 20,
        todayLearnedWords: 0,
      }
    );
  }, [user]);

  const setTheme = (theme: ThemeMode) =>
    setUser((prev) => ({ ...prev, theme }));

  const setUILanguage = (uiLanguage: UILanguage) =>
    setUser((prev) => ({ ...prev, uiLanguage }));

  const setActiveLanguage = (code: string) =>
    setUser((prev) => {
      const exists = prev.languages.some((l) => l.languageCode === code);
      if (exists) return { ...prev, activeLanguageCode: code };
      return {
        ...prev,
        activeLanguageCode: code,
        languages: [
          ...prev.languages,
          {
            languageCode: code,
            role: "secondary",
            xp: 0,
            skills: { reading: 15, listening: 15, writing: 15, speaking: 15, grammar: 15 },
            dailyGoalWords: 15,
            todayLearnedWords: 0,
          },
        ],
      };
    });

  const recordWordAttempt = (
    word: WordItem,
    isCorrect: boolean,
    responseMs: number,
    method: string,
    fromOnboarding = false
  ) => {
    setUser((prev) => {
      const updatedProgress = updateWordSRS(
        prev.wordProgress[word.id],
        word,
        isCorrect,
        responseMs,
        method,
        fromOnboarding
      );

      const xpGain = isCorrect ? 15 : 4;
      const coinGain = isCorrect ? 5 : 1;

      const updatedLanguages = prev.languages.map((lang) => {
        if (lang.languageCode !== word.languageCode) return lang;
        return {
          ...lang,
          xp: lang.xp + xpGain,
          todayLearnedWords: isCorrect
            ? lang.todayLearnedWords + 1
            : lang.todayLearnedWords,
        };
      });

      return {
        ...prev,
        totalXP: prev.totalXP + xpGain,
        totalCoins: prev.totalCoins + coinGain,
        languages: updatedLanguages,
        wordProgress: {
          ...prev.wordProgress,
          [word.id]: updatedProgress,
        },
      };
    });
  };

  const addXPAndCoins = (xp: number, coins: number) => {
    setUser((prev) => ({
      ...prev,
      totalXP: prev.totalXP + xp,
      totalCoins: prev.totalCoins + coins,
      languages: prev.languages.map((l) =>
        l.languageCode === prev.activeLanguageCode
          ? { ...l, xp: l.xp + xp }
          : l
      ),
    }));
  };

  const updateSkill = (skill: keyof SkillScores, delta: number) => {
    setUser((prev) => ({
      ...prev,
      languages: prev.languages.map((l) => {
        if (l.languageCode !== prev.activeLanguageCode) return l;
        return {
          ...l,
          skills: {
            ...l.skills,
            [skill]: Math.max(0, Math.min(100, l.skills[skill] + delta)),
          },
        };
      }),
    }));
  };

  const toggleNotebook = (wordId: string) => {
    setUser((prev) => {
      const exists = prev.personalNotebook.includes(wordId);
      return {
        ...prev,
        personalNotebook: exists
          ? prev.personalNotebook.filter((id) => id !== wordId)
          : [...prev.personalNotebook, wordId],
      };
    });
  };

  const completeOnboarding: WordQuestContextValue["completeOnboarding"] = ({
    goal,
    ageGroup,
    selectedLanguages,
    knownWordIds,
    unsureWordIds,
    unknownWordIds,
  }) => {
    const mode = getPedagogicalMode(ageGroup);
    const parental = ageGroup === "6-9" || ageGroup === "10-13";
    const dailyGoal = getRecommendedDailyGoal(ageGroup, "A2");

    setUser((prev) => {
      const nextProgress = { ...prev.wordProgress };
      for (const id of knownWordIds) {
        const w = allWords.find((item) => item.id === id);
        if (w) {
          // Manipülasyon önleme: onboarding'de "Biliyorum" demek verifiedBySRS=false kalır
          nextProgress[id] = updateWordSRS(
            nextProgress[id],
            w,
            true,
            2000,
            "Onboarding Tanıma Testi",
            true
          );
        }
      }
      for (const id of [...unsureWordIds, ...unknownWordIds]) {
        const w = allWords.find((item) => item.id === id);
        if (w) {
          nextProgress[id] = updateWordSRS(
            nextProgress[id],
            w,
            false,
            4000,
            "Onboarding Tanıma Testi",
            true
          );
        }
      }

      const langs: UserLanguageProfile[] = selectedLanguages.map((code, idx) => {
        const existing = prev.languages.find((l) => l.languageCode === code);
        if (existing) {
          return {
            ...existing,
            role: idx === 0 ? "primary" : idx === 1 ? "secondary" : "future",
            dailyGoalWords: dailyGoal,
          };
        }
        return {
          languageCode: code,
          role: idx === 0 ? "primary" : idx === 1 ? "secondary" : "future",
          xp: 100,
          skills: {
            reading: 30,
            listening: 28,
            writing: 25,
            speaking: 22,
            grammar: 30,
          },
          dailyGoalWords: dailyGoal,
          todayLearnedWords: 0,
        };
      });

      return {
        ...prev,
        onboardingCompleted: true,
        goal,
        ageGroup,
        pedagogicalMode: mode,
        parentalControlsEnabled: parental,
        activeLanguageCode: selectedLanguages[0] ?? "en",
        languages: langs,
        wordProgress: nextProgress,
      };
    });
  };

  const buyCosmetic = (item: CosmeticItem) => {
    if (user.ownedCosmetics.includes(item.id)) return true;
    if (user.totalCoins < item.priceCoins) return false;
    setUser((prev) => ({
      ...prev,
      totalCoins: prev.totalCoins - item.priceCoins,
      ownedCosmetics: [...prev.ownedCosmetics, item.id],
    }));
    return true;
  };

  const equipCosmetic = (item: CosmeticItem) => {
    if (!user.ownedCosmetics.includes(item.id)) return;
    setUser((prev) => ({
      ...prev,
      equippedFrame: item.category === "frame" ? item.preview : prev.equippedFrame,
      equippedAvatar: item.category === "avatar" ? item.preview : prev.equippedAvatar,
    }));
  };

  const toggleVacationMode = () =>
    setUser((prev) => ({ ...prev, vacationMode: !prev.vacationMode }));

  const togglePremiumDemo = () =>
    setUser((prev) => ({ ...prev, isPremium: !prev.isPremium }));

  const addAssignment = (assignment: AssignmentItem) =>
    setUser((prev) => ({
      ...prev,
      assignments: [assignment, ...prev.assignments],
    }));

  const completeAssignmentProgress = (id: string, delta: number) =>
    setUser((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id !== id) return a;
        const nextCount = Math.min(a.targetCount, a.completedCount + delta);
        return {
          ...a,
          completedCount: nextCount,
          status: nextCount >= a.targetCount ? "completed" : "active",
        };
      }),
    }));

  const addCustomWords = (words: WordItem[]) => {
    setCustomWords((prev) => [...prev, ...words]);
  };

  const exportUserData = () => JSON.stringify({ user, customWords }, null, 2);

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CUSTOM_WORDS_KEY);
    setUser(DEFAULT_USER_STATE);
    setCustomWords([]);
  };

  return (
    <WordQuestContext.Provider
      value={{
        user,
        allWords,
        activeLanguageProfile,
        hydrated,
        setTheme,
        setUILanguage,
        setActiveLanguage,
        recordWordAttempt,
        addXPAndCoins,
        updateSkill,
        toggleNotebook,
        completeOnboarding,
        buyCosmetic,
        equipCosmetic,
        toggleVacationMode,
        togglePremiumDemo,
        addAssignment,
        completeAssignmentProgress,
        addCustomWords,
        exportUserData,
        resetAllData,
      }}
    >
      {children}
    </WordQuestContext.Provider>
  );
}

export function useWordQuest() {
  const ctx = useContext(WordQuestContext);
  if (!ctx) throw new Error("useWordQuest must be used inside WordQuestProvider");
  return ctx;
}
