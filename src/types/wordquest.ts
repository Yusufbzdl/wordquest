export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type UILanguage =
  | "tr"
  | "en"
  | "de"
  | "fr"
  | "es"
  | "ar"
  | "ja"
  | "ko"
  | "zh"
  | "ru";

export type ThemeMode = "dark" | "light";

export type LearningGoal =
  | "new_language"
  | "improve_known"
  | "exam_prep"
  | "multi_language";

export type AgeGroup =
  | "6-9"
  | "10-13"
  | "14-17"
  | "18-25"
  | "26-45"
  | "46+";

export type PedagogicalMode = "child" | "teen" | "adult";

export type WordStatus = "unknown" | "review" | "learned";

export type PartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "preposition"
  | "phrase";

export type LeagueTier =
  | "Bronz"
  | "Gümüş"
  | "Altın"
  | "Platin"
  | "Elmas"
  | "Usta"
  | "Efsane";

export interface LanguageInfo {
  code: string;
  nameTr: string;
  nameEn: string;
  nativeName: string;
  flag: string;
  accentOptions: string[];
}

export interface WordSense {
  pos: string;
  meaning: string;
  example?: string;
}

export interface WordItem {
  id: string;
  languageCode: string;
  word: string;
  translationTr: string;
  translationEn: string;
  meanings?: WordSense[];
  ipa: string;
  partOfSpeech: PartOfSpeech;
  plural?: string;
  cefr: CEFRLevel;
  exampleSentence: string;
  exampleTranslationTr: string;
  synonyms: string[];
  antonyms: string[];
  nuances: string;
  usageContext: string;
  collocations: string[];
  wordFamily: {
    noun?: string;
    verb?: string;
    adjective?: string;
    adverb?: string;
  };
  categories: string[];
  visualEmoji: string;
  difficultyWeight: number; // 1..5
}

export interface UserWordProgress {
  wordId: string;
  status: WordStatus;
  firstLearnedAt: string;
  lastReviewedAt: string;
  nextReviewAt: string;
  correctCount: number;
  wrongCount: number;
  repetitionStage: number; // 0: 10m, 1: 1d, 2: 3d, 3: 7d, 4: 15-30d
  avgResponseMs: number;
  recallProbability: number; // 0..100
  verifiedBySRS: boolean; // Manipulation prevention rule
  learningMethod: string;
}

export interface SkillScores {
  reading: number; // 0..100
  listening: number; // 0..100
  writing: number; // 0..100
  speaking: number; // 0..100
  grammar: number; // 0..100
}

export interface UserLanguageProfile {
  languageCode: string;
  role: "primary" | "secondary" | "future";
  xp: number;
  skills: SkillScores;
  dailyGoalWords: number;
  todayLearnedWords: number;
}

export interface ParagraphExercise {
  id: string;
  languageCode: string;
  cefr: CEFRLevel;
  theme: string;
  title: string;
  text: string;
  referenceTranslationTr: string;
  keyVocabularyIds: string[];
  comprehensionQuestions: {
    question: string;
    options: string[];
    correctIndex: number;
  }[];
}

export interface ParagraphRubricResult {
  meaningScore: number; // /40
  vocabularyScore: number; // /25
  grammarScore: number; // /20
  sentenceStructureScore: number; // /10
  spellingScore: number; // /5
  totalScore: number; // /100
  feedback: string[];
  matchedKeywords: string[];
  missedKeywords: string[];
}

export interface ExamDefinition {
  id: string;
  category: "language" | "academic";
  name: string;
  fullName: string;
  languageCode: string;
  questionCount: number;
  durationMinutes: number;
  lastScore?: number;
  description: string;
}

export interface ExamQuestion {
  id: string;
  examId: string;
  topic: "Kelime" | "Dil Bilgisi" | "Paragraf" | "Çeviri" | "Sözel Mantık";
  cefr: CEFRLevel;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TravelPhrase {
  id: string;
  category: string;
  cefr: CEFRLevel;
  phrase: string;
  translationTr: string;
  pronunciationNote: string;
  keywords: { word: string; meaning: string }[];
  countryPack: string;
}

export interface IslandNode {
  id: string;
  name: string;
  subtitle: string;
  requiredVerifiedWords: number;
  requiredSkillAvg: number;
  tasks: { id: string; title: string; completed: boolean; xp: number }[];
  badgeName: string;
}

export interface CosmeticItem {
  id: string;
  name: string;
  category: "frame" | "avatar" | "badge" | "background" | "theme" | "card";
  priceCoins: number;
  preview: string;
  description: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  languageCode: string;
  cefr: CEFRLevel;
  type: string;
  targetCount: number;
  completedCount: number;
  dueDate: string;
  assignedBy: string;
  status: "active" | "completed";
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  avatar: string;
  league: LeagueTier;
  xp: number;
  verifiedWords: number;
  accuracyRate: number;
  streakDays: number;
  examBestScore: number;
  gameWins: number;
  country: string;
  isFriend?: boolean;
  isCurrentUser?: boolean;
}

export interface UserState {
  id: string;
  username: string;
  displayName: string;
  onboardingCompleted: boolean;
  goal: LearningGoal;
  ageGroup: AgeGroup;
  pedagogicalMode: PedagogicalMode;
  parentalControlsEnabled: boolean;
  uiLanguage: UILanguage;
  theme: ThemeMode;
  activeLanguageCode: string;
  languages: UserLanguageProfile[];
  streakDays: number;
  longestStreak: number;
  streakFreezeCount: number;
  vacationMode: boolean;
  totalCoins: number;
  totalXP: number;
  isPremium: boolean;
  equippedFrame: string;
  equippedAvatar: string;
  ownedCosmetics: string[];
  wordProgress: Record<string, UserWordProgress>;
  personalNotebook: string[]; // wordIds
  assignments: AssignmentItem[];
  completedIslands: string[];
  unlockedAchievements: string[];
  studyHistory: { date: string; minutes: number; words: number }[];
}
