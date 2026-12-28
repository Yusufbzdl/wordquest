import {
  AgeGroup,
  CEFRLevel,
  LeagueTier,
  ParagraphExercise,
  ParagraphRubricResult,
  PedagogicalMode,
  SkillScores,
  UserState,
  UserWordProgress,
  WordItem,
  WordStatus,
} from "@/types/wordquest";

export const LEVEL_EVERYDAY_WORD_TARGET = 1000;
export const LEVEL_PASS_ACCURACY_PCT = 70;
export const QUIZ_MIN_QUESTIONS = 20;

export const CEFR_WORD_TARGETS: Record<CEFRLevel, number> = {
  A1: 500,
  A2: 1000,
  B1: 2000,
  B2: 3000,
  C1: 4000,
  C2: 5000,
};

const SRS_INTERVALS_MINUTES = [
  10, // Stage 0: 10 dakika (İlk öğrenme)
  60 * 24, // Stage 1: 1 gün (İlk başarılı tekrar)
  60 * 24 * 3, // Stage 2: 3 gün (İyi hatırlama)
  60 * 24 * 7, // Stage 3: 7 gün (Güçlü hatırlama)
  60 * 24 * 21, // Stage 4: 15-30 gün (Kalıcı öğrenme)
];

export function getPedagogicalMode(ageGroup: AgeGroup): PedagogicalMode {
  if (ageGroup === "6-9" || ageGroup === "10-13") return "child";
  if (ageGroup === "14-17") return "teen";
  return "adult";
}

export function getRecommendedDailyGoal(
  ageGroup: AgeGroup,
  cefr: CEFRLevel
): number {
  const baseByAge: Record<AgeGroup, number> = {
    "6-9": 10,
    "10-13": 15,
    "14-17": 20,
    "18-25": 25,
    "26-45": 20,
    "46+": 15,
  };
  const multiplier = cefr === "C1" || cefr === "C2" ? 1.2 : 1;
  return Math.round(baseByAge[ageGroup] * multiplier);
}

/**
 * Kelime Seviyesi: Kullanıcı A2'den başlar; her seviyede en az 1.000+ gündelik kelime hedeflenir.
 */
export function calculateWordCEFR(verifiedWordCount: number): CEFRLevel {
  if (verifiedWordCount >= 5000) return "C2";
  if (verifiedWordCount >= 4000) return "C1";
  if (verifiedWordCount >= 3000) return "B2";
  if (verifiedWordCount >= 2000) return "B1";
  return "A2";
}

export function getOverallAccuracyPct(
  wordProgress: Record<string, UserWordProgress>
): number {
  let correct = 0;
  let wrong = 0;
  for (const p of Object.values(wordProgress)) {
    correct += p.correctCount;
    wrong += p.wrongCount;
  }
  const total = correct + wrong;
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function calculateLevelProgression(
  verifiedWordCount: number,
  wordProgress: Record<string, UserWordProgress>
): {
  level: CEFRLevel;
  nextLevel: CEFRLevel | null;
  wordTarget: number;
  verifiedWordCount: number;
  accuracyPct: number;
  wordProgressPct: number;
  canAdvance: boolean;
} {
  const order: CEFRLevel[] = ["A2", "B1", "B2", "C1", "C2"];
  const accuracyPct = getOverallAccuracyPct(wordProgress);
  let levelIdx = 0; // Kullanıcı her zaman A2'den başlar

  // Bir sonraki seviyeye geçmek için 1000+ kelimelik baraj VE en az %70 bilme oranı gerekir
  for (let i = 0; i < order.length - 1; i++) {
    const needed = CEFR_WORD_TARGETS[order[i]];
    if (verifiedWordCount >= needed && accuracyPct >= LEVEL_PASS_ACCURACY_PCT) {
      levelIdx = i + 1;
    } else {
      break;
    }
  }

  const level = order[levelIdx];
  const nextLevel = levelIdx < order.length - 1 ? order[levelIdx + 1] : null;
  const wordTarget = CEFR_WORD_TARGETS[level];
  const wordProgressPct = Math.min(
    100,
    Math.round((verifiedWordCount / Math.max(1, wordTarget)) * 100)
  );
  const canAdvance =
    verifiedWordCount >= wordTarget && accuracyPct >= LEVEL_PASS_ACCURACY_PCT;

  return {
    level,
    nextLevel,
    wordTarget,
    verifiedWordCount,
    accuracyPct,
    wordProgressPct,
    canAdvance,
  };
}

/**
 * Çift Göstergeli Seviye Hesaplama Sistemi:
 * Kullanıcı A2'den başlar; üst seviyeye geçişte en az %70 başarı + beceri ortalaması aranır.
 */
export function calculateGeneralCEFR(
  verifiedWordCount: number,
  skills: SkillScores
): { level: CEFRLevel; compositeScore: number } {
  const skillAvg =
    (skills.reading +
      skills.listening +
      skills.writing +
      skills.speaking +
      skills.grammar) /
    5;

  const vocabScore = Math.min(100, (verifiedWordCount / 5000) * 100);
  // %40 kelime hazinesi, %60 aktif dil becerileri
  const compositeScore = Math.round(vocabScore * 0.4 + skillAvg * 0.6);

  if (compositeScore >= 88 && skillAvg >= 82 && verifiedWordCount >= 4000) return { level: "C2", compositeScore };
  if (compositeScore >= 76 && skillAvg >= 70 && verifiedWordCount >= 3000) return { level: "C1", compositeScore };
  if (compositeScore >= 64 && skillAvg >= 60 && verifiedWordCount >= 2000) return { level: "B2", compositeScore };
  if (compositeScore >= 52 && skillAvg >= 48 && verifiedWordCount >= 1000) return { level: "B1", compositeScore };
  return { level: "A2", compositeScore };
}

/**
 * Akıllı Kelime Tekrar Algoritması (Spaced Repetition)
 * Yanıt hızı, doğruluk geçmişi ve zorluk seviyesine göre bir sonraki tekrar zamanını günceller.
 */
export function updateWordSRS(
  existing: UserWordProgress | undefined,
  word: WordItem,
  isCorrect: boolean,
  responseMs: number,
  method: string,
  fromOnboarding = false
): UserWordProgress {
  const now = new Date();
  const prevStage = existing?.repetitionStage ?? 0;
  const correctCount = (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0);
  const wrongCount = (existing?.wrongCount ?? 0) + (isCorrect ? 0 : 1);

  let nextStage = prevStage;
  if (isCorrect) {
    // Hızlı ve doğru yanıt aşama atlamayı destekler
    const speedBonus = responseMs < 2800 && prevStage < 3 ? 1 : 0;
    nextStage = Math.min(4, prevStage + 1 + speedBonus);
  } else {
    nextStage = Math.max(0, prevStage - 1);
  }

  const baseMinutes = SRS_INTERVALS_MINUTES[nextStage];
  const difficultyFactor = isCorrect
    ? Math.max(0.75, 1.15 - word.difficultyWeight * 0.08)
    : 0.5;
  const intervalMinutes = Math.round(baseMinutes * difficultyFactor);
  const nextReviewAt = new Date(
    now.getTime() + intervalMinutes * 60 * 1000
  ).toISOString();

  const totalAttempts = correctCount + wrongCount;
  const accuracy = totalAttempts > 0 ? (correctCount / totalAttempts) * 100 : 50;
  const speedPenalty = responseMs > 6000 ? 8 : 0;
  const recallProbability = Math.max(
    10,
    Math.min(99, Math.round(accuracy - speedPenalty))
  );

  let status: WordStatus = "review";
  if (!isCorrect && nextStage === 0) status = "unknown";
  else if (nextStage >= 3 && recallProbability >= 80) status = "learned";

  // Manipülasyon Önleme Kuralı: Onboarding'de sadece "Biliyorum" demek doğrulama sayılmaz
  const verifiedBySRS =
    (existing?.verifiedBySRS ?? false) || (!fromOnboarding && isCorrect);

  const prevAvg = existing?.avgResponseMs ?? responseMs;
  const avgResponseMs = Math.round((prevAvg + responseMs) / 2);

  return {
    wordId: word.id,
    status,
    firstLearnedAt: existing?.firstLearnedAt ?? now.toISOString(),
    lastReviewedAt: now.toISOString(),
    nextReviewAt,
    correctCount,
    wrongCount,
    repetitionStage: nextStage,
    avgResponseMs,
    recallProbability,
    verifiedBySRS,
    learningMethod: method,
  };
}

/**
 * Bir kelimenin tekrar öncelik puanını hesaplar (yüksek puan = önce çıkmalı).
 */
export function computeWordPriority(
  word: WordItem,
  progress?: UserWordProgress,
  nowMs = 0
): number {
  if (!progress) return 40 + word.difficultyWeight * 5;
  const dueMs = new Date(progress.nextReviewAt).getTime();
  const overdueHours =
    nowMs > 0 ? Math.max(0, (nowMs - dueMs) / (1000 * 60 * 60)) : 0;
  const errorWeight = progress.wrongCount * 14;
  const recallRisk = 100 - progress.recallProbability;
  return Math.round(
    overdueHours * 2 + errorWeight + recallRisk * 0.6 + word.difficultyWeight * 4
  );
}

/**
 * Akıllı Öneri Motoru: Günlük unutulma riski yüksek 15 tekrar + 10 yeni kelime
 */
export function buildDailySmartPlan(
  allWords: WordItem[],
  progressMap: Record<string, UserWordProgress>,
  activeLang: string,
  nowMs = 0,
  userLevel?: CEFRLevel
) {
  const langWords = allWords.filter((w) => w.languageCode === activeLang);
  const dueReviews = langWords
    .filter((w) => progressMap[w.id])
    .sort(
      (a, b) =>
        computeWordPriority(b, progressMap[b.id], nowMs) -
        computeWordPriority(a, progressMap[a.id], nowMs)
    )
    .slice(0, 15);

  const unseen = langWords.filter((w) => !progressMap[w.id]);
  const levelMatched = userLevel
    ? unseen.filter((w) => w.cefr === userLevel)
    : unseen;
  const newWords = (levelMatched.length >= 5 ? levelMatched : unseen).slice(0, 10);

  const difficultWords = langWords.filter((w) => {
    const p = progressMap[w.id];
    return p && (p.wrongCount > p.correctCount || p.recallProbability < 65);
  });

  return {
    dueReviews,
    newWords,
    difficultWords,
  };
}

/**
 * Paragraf Çevirisi 100 Puanlık Değerlendirme Rubriği (Bölüm 12)
 */
export function evaluateParagraphTranslation(
  exercise: ParagraphExercise,
  userTranslation: string,
  allWords: WordItem[]
): ParagraphRubricResult {
  const cleaned = userTranslation.trim();
  if (!cleaned) {
    return {
      meaningScore: 0,
      vocabularyScore: 0,
      grammarScore: 0,
      sentenceStructureScore: 0,
      spellingScore: 0,
      totalScore: 0,
      feedback: ["Lütfen değerlendirme için çevirinizi yazın."],
      matchedKeywords: [],
      missedKeywords: exercise.keyVocabularyIds,
    };
  }

  const lowerUser = cleaned.toLocaleLowerCase("tr-TR");
  const lowerRef = exercise.referenceTranslationTr.toLocaleLowerCase("tr-TR");

  const refTokens = lowerRef
    .replace(/[.,!?;:"'()]/g, "")
    .split(/\s+/)
    .filter((t) => t.length > 2);
  const userTokens = lowerUser
    .replace(/[.,!?;:"'()]/g, "")
    .split(/\s+/)
    .filter((t) => t.length > 2);

  const uniqueRef = Array.from(new Set(refTokens));
  const overlap = uniqueRef.filter((tok) =>
    userTokens.some((ut) => ut.includes(tok.slice(0, 4)) || tok.includes(ut.slice(0, 4)))
  );
  const semanticRatio = uniqueRef.length > 0 ? overlap.length / uniqueRef.length : 0.5;

  // Anahtar kelime kontrolü
  const matchedKeywords: string[] = [];
  const missedKeywords: string[] = [];
  for (const wid of exercise.keyVocabularyIds) {
    const wObj = allWords.find((w) => w.id === wid);
    if (!wObj) continue;
    const trParts = wObj.translationTr
      .toLocaleLowerCase("tr-TR")
      .split(/[,/]/)[0]
      .trim()
      .split(/\s+/)[0];
    if (trParts && lowerUser.includes(trParts.slice(0, Math.max(3, trParts.length - 1)))) {
      matchedKeywords.push(wObj.word);
    } else {
      missedKeywords.push(wObj.word);
    }
  }

  const keyRatio =
    exercise.keyVocabularyIds.length > 0
      ? matchedKeywords.length / exercise.keyVocabularyIds.length
      : semanticRatio;

  const meaningScore = Math.min(40, Math.round(semanticRatio * 34 + 6));
  const vocabularyScore = Math.min(25, Math.round(keyRatio * 20 + semanticRatio * 5));
  const lengthRatio = Math.min(
    1.2,
    cleaned.length / Math.max(20, exercise.referenceTranslationTr.length)
  );
  const grammarScore = Math.min(
    20,
    Math.round((lengthRatio > 0.55 ? 14 : 8) + semanticRatio * 6)
  );
  const hasSentencePunctuation = /[.!?]$/.test(cleaned);
  const startsUpper = /^[A-ZÇĞİÖŞÜ]/.test(cleaned);
  const sentenceStructureScore = Math.min(
    10,
    Math.round(semanticRatio * 7 + (cleaned.split(/\s+/).length >= 6 ? 3 : 1))
  );
  const spellingScore =
    (hasSentencePunctuation ? 3 : 1) + (startsUpper ? 2 : 1);

  const totalScore = Math.min(
    100,
    meaningScore +
      vocabularyScore +
      grammarScore +
      sentenceStructureScore +
      spellingScore
  );

  const feedback: string[] = [];
  if (meaningScore >= 32) {
    feedback.push("Ana fikir ve nüanslar büyük ölçüde doğru aktarılmış.");
  } else {
    feedback.push("Anlam doğruluğunu artırmak için cümlenin bağlamını tekrar kontrol edin.");
  }
  if (missedKeywords.length > 0) {
    feedback.push(
      `Kişisel sözlüğe eklenebilecek / eksik yansıtılan anahtar kelimeler: ${missedKeywords.join(", ")}.`
    );
  }
  if (!hasSentencePunctuation || !startsUpper) {
    feedback.push("Büyük harf başlangıcı ve cümle sonu noktalama işaretine dikkat edin.");
  }

  return {
    meaningScore,
    vocabularyScore,
    grammarScore,
    sentenceStructureScore,
    spellingScore,
    totalScore,
    feedback,
    matchedKeywords,
    missedKeywords,
  };
}

export function getLeagueFromXP(xp: number): LeagueTier {
  if (xp >= 40000) return "Efsane";
  if (xp >= 25000) return "Usta";
  if (xp >= 15000) return "Elmas";
  if (xp >= 8000) return "Platin";
  if (xp >= 4000) return "Altın";
  if (xp >= 1500) return "Gümüş";
  return "Bronz";
}

export function getVerifiedWordCount(user: UserState, langCode?: string): number {
  return Object.values(user.wordProgress).filter((p) => {
    if (!p.verifiedBySRS) return false;
    if (!langCode) return true;
    return p.wordId.startsWith(`${langCode}_`);
  }).length;
}
