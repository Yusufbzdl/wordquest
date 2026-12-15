import { UILanguage, WordItem } from "@/types/wordquest";

export interface NativeLanguageOption {
  code: UILanguage;
  label: string;
  shortCode: string;
  rtl?: boolean;
}

export const NATIVE_LANGUAGES: NativeLanguageOption[] = [
  { code: "en", label: "English", shortCode: "EN" },
  { code: "tr", label: "Türkçe", shortCode: "TR" },
  { code: "de", label: "Deutsch", shortCode: "DE" },
  { code: "fr", label: "Français", shortCode: "FR" },
  { code: "es", label: "Español", shortCode: "ES" },
  { code: "ar", label: "العربية", shortCode: "AR", rtl: true },
  { code: "ja", label: "日本語", shortCode: "JA" },
  { code: "ko", label: "한국어", shortCode: "KO" },
  { code: "zh", label: "中文", shortCode: "ZH" },
  { code: "ru", label: "Русский", shortCode: "RU" },
];

export interface UIStrings {
  // Nav & Shell
  navHome: string;
  navLearn: string;
  navGames: string;
  navCompete: string;
  navProfile: string;
  managementSection: string;
  onboardingWizard: string;
  teacherPanel: string;
  adminPanel: string;
  childMode: string;
  teenMode: string;
  adultMode: string;
  parentalActive: string;
  nativeLangLabel: string;
  targetLangLabel: string;
  searchPlaceholder: string;

  // Home
  hello: string;
  heroSubGoal: string;
  heroSubDone: string;
  dailyGoal: string;
  yourProgress: string;
  currentLevel: string;
  totalWordsLabel: string;
  continueLearning: string;
  addLanguage: string;
  streak: string;
  streakDaysLabel: string;
  shieldLabel: string;
  completedPct: string;
  startStudying: string;
  gamesWorld: string;
  onboardingBannerTitle: string;
  onboardingBannerDesc: string;
  startWizard: string;
  quickAccess: string;
  learnWords: string;
  learnWordsSub: string;
  solveQuiz: string;
  solveQuizSub: string;
  playGames: string;
  playGamesSub: string;
  examCenter: string;
  examCenterSub: string;
  upcomingReviews: string;
  upcomingReviewsSub: string;
  difficultWords: string;
  difficultWordsSub: string;
  wordOfTheDay: string;
  revealMeaning: string;
  hideMeaning: string;
  smartPlanTitle: string;
  personalPlanBadge: string;
  stepLabel: string;
  step1Title: string;
  step1Sub: string;
  step2Title: string;
  step2Sub: string;
  step3Title: string;
  step3Sub: string;
  step4Title: string;
  step4Sub: string;
  yourRankings: string;
  seeAll: string;
  islandMapTitle: string;
  islandMapSub: string;
  developSkill: string;
  ecosystemTitle: string;
  ecosystemDesc: string;

  // Learn
  learnCenterTitle: string;
  learnCenterDesc: string;
  tabCards: string;
  tabQuiz: string;
  tabExams: string;
  tabGrammar: string;
  tabListening: string;
  tabParagraph: string;
  tabSpeaking: string;
  tabTravel: string;
  tabNotebook: string;
  tabAI: string;
  iKnow: string;
  reviewAgain: string;
  dontKnow: string;
  meaningPrompt: string;

  // Games
  gamesCenterTitle: string;
  gamesCenterDesc: string;
  sessionScore: string;
  hintLabel: string;
  multiplayerTitle: string;
  fairMatchDesc: string;
  newRoomCode: string;
  startMatch: string;
  readyLabel: string;
  waitingLabel: string;
  roomCodeLabel: string;

  // Compete, Profile, Teacher, Admin
  competeTitle: string;
  competeDesc: string;
  profileMyLangs: string;
  profileCalendar: string;
  profileAssignments: string;
  profileStore: string;
  profileGDPR: string;
  teacherTitle: string;
  adminTitle: string;

  // Onboarding
  chooseNativeTitle: string;
  chooseNativeDesc: string;
  continueBtn: string;
  backBtn: string;
}

const EN_STRINGS: UIStrings = {
  navHome: "Home",
  navLearn: "Learn",
  navGames: "Games",
  navCompete: "Compete",
  navProfile: "Profile",
  managementSection: "Management & Setup",
  onboardingWizard: "Level & Goal Wizard",
  teacherPanel: "Teacher Panel",
  adminPanel: "Admin Panel",
  childMode: "Child Mode",
  teenMode: "Teen Mode",
  adultMode: "Adult Mode",
  parentalActive: "Parental controls active",
  nativeLangLabel: "App Language",
  targetLangLabel: "Learning",
  searchPlaceholder: "Search words, exams, or games...",

  hello: "Hello",
  heroSubGoal: "Let's learn something new today.",
  heroSubDone: "Great job! You completed today's goal.",
  dailyGoal: "Daily Goal",
  yourProgress: "Your Progress",
  currentLevel: "Current Level",
  totalWordsLabel: "Verified Words",
  continueLearning: "Continue Learning",
  addLanguage: "Add Language",
  streak: "Daily Streak",
  streakDaysLabel: "Days",
  shieldLabel: "Freeze",
  completedPct: "completed",
  startStudying: "Keep Going",
  gamesWorld: "Game World",
  onboardingBannerTitle: "Initial Level & Goal Wizard Not Completed",
  onboardingBannerDesc:
    "Set your goal, age group, and initial vocabulary level to build your personal plan.",
  startWizard: "Start Wizard",
  quickAccess: "Quick Access",
  learnWords: "Learn Words",
  learnWordsSub: "Smart SRS cards",
  solveQuiz: "Take Quiz",
  solveQuizSub: "6 quiz modes",
  playGames: "Play Games",
  playGamesSub: "10 learning games",
  examCenter: "Exam Center",
  examCenterSub: "YDS, TOEFL, IELTS",
  upcomingReviews: "Upcoming Reviews",
  upcomingReviewsSub: "Smart SRS queue",
  difficultWords: "Difficult Words",
  difficultWordsSub: "Focus & review",
  wordOfTheDay: "Word of the Day",
  revealMeaning: "Show Meaning",
  hideMeaning: "Hide",
  smartPlanTitle: "Smart Recommendation Engine — Today's Plan",
  personalPlanBadge: "Personal Plan",
  stepLabel: "STEP",
  step1Title: "High-Risk Word Review",
  step1Sub: "Words due for spaced repetition",
  step2Title: "Level-Matched New Words",
  step2Sub: "New vocabulary ready to learn",
  step3Title: "Paragraph Reading & Translation",
  step3Sub: "Instant 100-point rubric feedback",
  step4Title: "Listening & Control Quiz",
  step4Sub: "Transcript listening + 10-question check",
  yourRankings: "Your Rankings",
  seeAll: "See All →",
  islandMapTitle: "Interactive Language Growth Map",
  islandMapSub: "Islands unlock as your verified words and skill average grow.",
  developSkill: "Improve Skills →",
  ecosystemTitle: "Ecosystem Modules (20 Integrated Features)",
  ecosystemDesc:
    "Personal Notebook, Grammar Academy, Listening Center, Conjugation, Import and more",

  learnCenterTitle: "Learning & Exam Center",
  learnCenterDesc:
    "Vocabulary Academy, Quizzes, Exam Center, Grammar, Listening, Paragraph Translation, Speaking Lab, Travel Mode, and AI Tutor.",
  tabCards: "Vocab Academy",
  tabQuiz: "Quiz System",
  tabExams: "Exam Center",
  tabGrammar: "Grammar & Verbs",
  tabListening: "Listening & Stories",
  tabParagraph: "Reading & Translation",
  tabSpeaking: "Speaking Lab",
  tabTravel: "Travel Mode",
  tabNotebook: "Dictionary & Import",
  tabAI: "AI Tutor",
  iKnow: "I Know",
  reviewAgain: "Review",
  dontKnow: "Don't Know",
  meaningPrompt: "What does this word mean?",

  gamesCenterTitle: "Game Center — Learn While Playing",
  gamesCenterDesc:
    "10 educational language games · Every correct answer updates your SRS knowledge graph.",
  sessionScore: "Session Score",
  hintLabel: "Hint",
  multiplayerTitle: "Multiplayer Lobby — Word Battle",
  fairMatchDesc:
    "Fair Matchmaking active: A1 learners are never matched against B2 opponents.",
  newRoomCode: "New Room Code",
  startMatch: "Start Match",
  readyLabel: "Ready ✓",
  waitingLabel: "Waiting",
  roomCodeLabel: "Room Code",

  competeTitle: "Live Competitions, Leagues & Community",
  competeDesc:
    "Rewards are strictly based on learning progress and participation — zero pay-to-win.",
  profileMyLangs: "My Languages (Independent Progress)",
  profileCalendar: "Streak Calendar & Study History",
  profileAssignments: "Active Assignments (Personal & Class)",
  profileStore: "Cosmetic Store",
  profileGDPR: "GDPR / Privacy Data Control",
  teacherTitle: "Teacher & Classroom Management Panel",
  adminTitle: "Admin Panel & Scope Checklist (48 Components)",

  chooseNativeTitle: "Choose Your App / Native Language",
  chooseNativeDesc:
    "You can switch the app language anytime. Your interface and word meanings adapt to this language, independent of the language you are learning.",
  continueBtn: "Continue",
  backBtn: "Back",
};

const TR_STRINGS: UIStrings = {
  navHome: "Ana Sayfa",
  navLearn: "Öğren",
  navGames: "Oyunlar",
  navCompete: "Yarış",
  navProfile: "Profil",
  managementSection: "Yönetim & Kurulum",
  onboardingWizard: "Seviye & Hedef Sihirbazı",
  teacherPanel: "Öğretmen Paneli",
  adminPanel: "Yönetici Paneli",
  childMode: "Çocuk Modu",
  teenMode: "Genç Modu",
  adultMode: "Yetişkin Modu",
  parentalActive: "Ebeveyn kontrolü aktif",
  nativeLangLabel: "Uygulama Dili",
  targetLangLabel: "Öğrenilen",
  searchPlaceholder: "Kelime, sınav veya oyun ara...",

  hello: "Merhaba",
  heroSubGoal: "Bugün yeni kelimeler öğrenmeye devam et.",
  heroSubDone: "Harika! Bugünkü kelime hedefini tamamladın.",
  dailyGoal: "Günlük Hedefin",
  yourProgress: "İlerlemen",
  currentLevel: "Mevcut Seviye",
  totalWordsLabel: "Doğrulanan Kelime",
  continueLearning: "Öğrenmeye Devam Et",
  addLanguage: "Dil Ekle",
  streak: "Günlük Seri",
  streakDaysLabel: "Gün",
  shieldLabel: "Koruma",
  completedPct: "tamamlandı",
  startStudying: "Devam Et",
  gamesWorld: "Oyun Dünyası",
  onboardingBannerTitle: "Başlangıç Seviye & Hedef Sihirbazı Tamamlanmadı",
  onboardingBannerDesc:
    "Hedefini, yaş grubunu ve başlangıç kelime seviyeni belirleyerek kişisel planını oluştur.",
  startWizard: "Sihirbazı Başlat",
  quickAccess: "Hızlı Erişim",
  learnWords: "Kelime Öğren",
  learnWordsSub: "Akıllı kartlarla",
  solveQuiz: "Quiz Çöz",
  solveQuizSub: "6 quiz modu",
  playGames: "Oyun Oyna",
  playGamesSub: "10 eğitsel oyun",
  examCenter: "Sınav Merkezi",
  examCenterSub: "YDS, TOEFL, ALES",
  upcomingReviews: "Yaklaşan Tekrarlar",
  upcomingReviewsSub: "Akıllı SRS sırası",
  difficultWords: "Zorlandığın Kelimeler",
  difficultWordsSub: "Telafi odakları",
  wordOfTheDay: "Günün Kelimesi",
  revealMeaning: "Anlamı Aç",
  hideMeaning: "Gizle",
  smartPlanTitle: "Akıllı Öneri Motoru — Bugünün Görevi",
  personalPlanBadge: "Kişisel Plan",
  stepLabel: "ADIM",
  step1Title: "Unutulma Riski Yüksek Tekrar",
  step1Sub: "Aralıklı tekrar bekleyen kelimeler",
  step2Title: "Seviyeye Uygun Yeni Kelimeler",
  step2Sub: "Öğrenilmeye hazır yeni kelimeler",
  step3Title: "Paragraf Okuma & Çeviri",
  step3Sub: "100 puanlık rubrik ile anında puanlama",
  step4Title: "Dinleme & Kontrol Quizi",
  step4Sub: "Transkriptli dinleme + 10 soruluk kontrol",
  yourRankings: "Sıralaman",
  seeAll: "Tümünü Gör →",
  islandMapTitle: "Etkileşimli Dil Gelişim Haritası",
  islandMapSub: "Adalar doğrulanan kelime ve beceri ortalaman arttıkça açılır.",
  developSkill: "Beceri Geliştir →",
  ecosystemTitle: "Ekosistem Modülleri (20 Entegre Özellik)",
  ecosystemDesc:
    "Kelime Defteri, Dil Bilgisi Akademisi, Dinleme Merkezi, Fiil Çekimi, İçe Aktarma ve daha fazlası",

  learnCenterTitle: "Öğrenme ve Sınav Merkezi",
  learnCenterDesc:
    "Kelime Akademisi, Quizler, Sınav Merkezi, Dil Bilgisi, Dinleme, Paragraf Çevirisi, Telaffuz Laboratuvarı, Seyahat Modu ve AI Öğretmen tek merkezde.",
  tabCards: "Kelime Akademisi",
  tabQuiz: "Quiz Sistemi",
  tabExams: "Sınav Merkezi",
  tabGrammar: "Dil Bilgisi & Fiiller",
  tabListening: "Dinleme & Hikâye",
  tabParagraph: "Paragraf & Çeviri",
  tabSpeaking: "Konuşma Lab",
  tabTravel: "Seyahat Modu",
  tabNotebook: "Sözlük & Import",
  tabAI: "AI Öğretmen",
  iKnow: "Biliyorum",
  reviewAgain: "Tekrar Et",
  dontKnow: "Bilmiyorum",
  meaningPrompt: "kelimesinin anlamı nedir?",

  gamesCenterTitle: "Oyun Merkezi — Dil Öğrenerek Eğlen",
  gamesCenterDesc:
    "10 farklı eğitsel dil oyunu · Her doğru yanıt SRS kelime grafiğine kaydedilir.",
  sessionScore: "Oturum Skoru",
  hintLabel: "İpucu",
  multiplayerTitle: "Çok Oyunculu Lobi — Kelime Savaşı",
  fairMatchDesc:
    "Adil Eşleştirme aktif: A1 seviyesindeki kullanıcı B2 rakiple eşleştirilmez.",
  newRoomCode: "Yeni Oda Kodu",
  startMatch: "Maçı Başlat",
  readyLabel: "Hazırım ✓",
  waitingLabel: "Bekliyor",
  roomCodeLabel: "Oda Kodu",

  competeTitle: "Canlı Yarışmalar, Ligler ve Topluluk",
  competeDesc:
    "Ödüller yalnızca öğrenme başarısına ve aktif katılıma dayanır; pay-to-win avantajı kesinlikle yoktur.",
  profileMyLangs: "Dillerim (Bağımsız İlerleme)",
  profileCalendar: "Seri Takvimi & Çalışma Geçmişi",
  profileAssignments: "Aktif Ödevler (Bireysel & Sınıf)",
  profileStore: "Kozmetik Mağaza",
  profileGDPR: "GDPR / KVKK Veri Gizliliği",
  teacherTitle: "Öğretmen & Sınıf Yönetim Paneli",
  adminTitle: "Yönetici Paneli & Ürün Kapsamı Kontrolü (48 Bileşen)",

  chooseNativeTitle: "Uygulama / Ana Dilini Seç",
  chooseNativeDesc:
    "Uygulama dilini istediğin zaman değiştirebilirsin. Menü dili ve kelime karşılıkları öğrenmek istediğin dilden tamamen bağımsızdır.",
  continueBtn: "Devam Et",
  backBtn: "Geri",
};

const DE_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "Startseite",
  navLearn: "Lernen",
  navGames: "Spiele",
  navCompete: "Wettbewerb",
  navProfile: "Profil",
  managementSection: "Verwaltung & Einrichtung",
  onboardingWizard: "Niveau- & Ziel-Assistent",
  teacherPanel: "Lehrer-Panel",
  adminPanel: "Admin-Panel",
  childMode: "Kindermodus",
  teenMode: "Jugendmodus",
  adultMode: "Erwachsenenmodus",
  parentalActive: "Kindersicherung aktiv",
  nativeLangLabel: "App-Sprache",
  targetLangLabel: "Lernsprache",
  searchPlaceholder: "Wörter, Prüfungen oder Spiele suchen...",
  hello: "Hallo",
  heroSubGoal: "Lass uns heute etwas Neues lernen.",
  heroSubDone: "Super! Du hast dein heutiges Tagesziel erreicht.",
  dailyGoal: "Tagesziel",
  yourProgress: "Dein Fortschritt",
  currentLevel: "Aktuelles Niveau",
  totalWordsLabel: "Verifizierte Wörter",
  continueLearning: "Weiterlernen",
  addLanguage: "Sprache hinzufügen",
  streak: "Tages-Serie",
  streakDaysLabel: "Tage",
  shieldLabel: "Schutz",
  completedPct: "abgeschlossen",
  startStudying: "Weiterlernen",
  gamesWorld: "Spielewelt",
  onboardingBannerTitle: "Einstufungs-Assistent noch nicht abgeschlossen",
  onboardingBannerDesc: "Lege dein Ziel, deine Altersgruppe und dein Startniveau fest.",
  startWizard: "Assistent starten",
  quickAccess: "Schnellzugriff",
  learnWords: "Wörter lernen",
  learnWordsSub: "Smarte SRS-Karten",
  solveQuiz: "Quiz lösen",
  solveQuizSub: "6 Quiz-Modi",
  playGames: "Spielen",
  playGamesSub: "10 Lernspiele",
  examCenter: "Prüfungszentrum",
  examCenterSub: "Goethe, TOEFL, YDS",
  upcomingReviews: "Wiederholungen",
  upcomingReviewsSub: "Smarte SRS-Warteschlange",
  difficultWords: "Schwierige Wörter",
  difficultWordsSub: "Fokus & Übung",
  wordOfTheDay: "Wort des Tages",
  revealMeaning: "Bedeutung zeigen",
  hideMeaning: "Verbergen",
  smartPlanTitle: "Smarter Lernplan für heute",
  personalPlanBadge: "Persönlicher Plan",
  stepLabel: "SCHRITT",
  step1Title: "Wiederholung mit Vergessensrisiko",
  step1Sub: "Fällige SRS-Wiederholungen",
  step2Title: "Neue Wörter für dein Niveau",
  step2Sub: "Bereit zum Lernen",
  step3Title: "Textlesen & Übersetzung",
  step3Sub: "Sofortige 100-Punkte-Bewertung",
  step4Title: "Hörverstehen & Kontroll-Quiz",
  step4Sub: "Transkript-Hören + 10 Fragen",
  yourRankings: "Deine Platzierung",
  seeAll: "Alle ansehen →",
  islandMapTitle: "Interaktive Sprach-Lernkarte",
  islandMapSub: "Inseln werden freigeschaltet, wenn deine Fähigkeiten wachsen.",
  developSkill: "Fähigkeiten verbessern →",
  ecosystemTitle: "Ökosystem-Module (20 Funktionen)",
  ecosystemDesc: "Vokabelheft, Grammatik-Akademie, Hörzentrum, Konjugation & mehr",
  learnCenterTitle: "Lern- und Prüfungszentrum",
  gamesCenterTitle: "Spielezentrum — Spielerisch lernen",
  iKnow: "Ich weiß es",
  reviewAgain: "Wiederholen",
  dontKnow: "Weiß ich nicht",
  meaningPrompt: "Was bedeutet dieses Wort?",
  hintLabel: "Hinweis",
  chooseNativeTitle: "App- / Muttersprache wählen",
  continueBtn: "Weiter",
  backBtn: "Zurück",
};

const FR_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "Accueil",
  navLearn: "Apprendre",
  navGames: "Jeux",
  navCompete: "Compétition",
  navProfile: "Profil",
  hello: "Bonjour",
  dailyGoal: "Objectif du jour",
  yourProgress: "Votre progression",
  continueLearning: "Continuer l'apprentissage",
  addLanguage: "Ajouter une langue",
  streak: "Série",
  startStudying: "Continuer",
  gamesWorld: "Jeux",
  wordOfTheDay: "Mot du jour",
  revealMeaning: "Afficher le sens",
  hideMeaning: "Masquer",
  learnCenterTitle: "Centre d'apprentissage et d'examens",
  gamesCenterTitle: "Centre de jeux",
  chooseNativeTitle: "Choisir la langue de l'application",
  continueBtn: "Continuer",
  backBtn: "Retour",
};

const ES_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "Inicio",
  navLearn: "Aprender",
  navGames: "Juegos",
  navCompete: "Competir",
  navProfile: "Perfil",
  hello: "Hola",
  dailyGoal: "Meta diaria",
  yourProgress: "Tu progreso",
  continueLearning: "Seguir aprendiendo",
  addLanguage: "Añadir idioma",
  streak: "Racha diaria",
  startStudying: "Continuar",
  gamesWorld: "Juegos",
  wordOfTheDay: "Palabra del día",
  revealMeaning: "Ver significado",
  hideMeaning: "Ocultar",
  learnCenterTitle: "Centro de Aprendizaje y Exámenes",
  gamesCenterTitle: "Centro de Juegos",
  chooseNativeTitle: "Elige el idioma de la aplicación",
  continueBtn: "Continuar",
  backBtn: "Atrás",
};

const AR_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "الرئيسية",
  navLearn: "تعلّم",
  navGames: "ألعاب",
  navCompete: "منافسة",
  navProfile: "الملف",
  hello: "مرحباً",
  dailyGoal: "الهدف اليومي",
  yourProgress: "تقدمك",
  continueLearning: "مواصلة التعلم",
  addLanguage: "إضافة لغة",
  streak: "السلسلة اليومية",
  startStudying: "متابعة",
  wordOfTheDay: "كلمة اليوم",
  learnCenterTitle: "مركز التعلم والامتحانات",
  gamesCenterTitle: "مركز الألعاب",
  chooseNativeTitle: "اختر لغة التطبيق",
  continueBtn: "متابعة",
  backBtn: "رجوع",
};

export const UI_STRINGS: Record<UILanguage, UIStrings> = {
  tr: TR_STRINGS,
  en: EN_STRINGS,
  de: DE_STRINGS,
  fr: FR_STRINGS,
  es: ES_STRINGS,
  ar: AR_STRINGS,
  ja: EN_STRINGS,
  ko: EN_STRINGS,
  zh: EN_STRINGS,
  ru: EN_STRINGS,
};

export function getWordMeaningInNative(
  word: WordItem,
  nativeLang: UILanguage
): string {
  if (nativeLang === "tr") return word.translationTr;
  return word.translationEn || word.translationTr;
}

const ISLAND_EN: Record<
  string,
  { name: string; subtitle: string; badge: string }
> = {
  island_vocab: {
    name: "1. Vocabulary Island",
    subtitle: "Core vocabulary & spaced repetition verification",
    badge: "Word Explorer",
  },
  island_grammar: {
    name: "2. Grammar Island",
    subtitle: "Tenses, prepositions, and verb conjugation mastery",
    badge: "Grammar Architect",
  },
  island_reading: {
    name: "3. Reading Island",
    subtitle: "Thematic paragraphs & 100-point translation rubric",
    badge: "Text Translator",
  },
  island_listening: {
    name: "4. Listening Island",
    subtitle: "Podcasts, dictation, and speed-adjusted audio",
    badge: "Sharp Ear",
  },
  island_speaking: {
    name: "5. Speaking Island",
    subtitle: "Pronunciation lab & AI roleplay scenarios",
    badge: "Fluent Speaker",
  },
  island_academic: {
    name: "6. Academic Island",
    subtitle: "YDS / TOEFL / IELTS exam strategies",
    badge: "Exam Strategist",
  },
  island_mastery: {
    name: "7. Mastery Island",
    subtitle: "C1–C2 idioms, abstract concepts & tournaments",
    badge: "Language Master",
  },
};

export function getLocalizedIsland(
  id: string,
  fallbackName: string,
  fallbackSub: string,
  fallbackBadge: string,
  uiLang: UILanguage
) {
  if (uiLang === "tr") {
    return { name: fallbackName, subtitle: fallbackSub, badge: fallbackBadge };
  }
  return (
    ISLAND_EN[id] ?? {
      name: fallbackName,
      subtitle: fallbackSub,
      badge: fallbackBadge,
    }
  );
}

const MODULE_EN: Record<number, { title: string; desc: string }> = {
  1: { title: "Personal Word Notebook", desc: "Create custom word lists and add your own examples" },
  2: { title: "Grammar Academy", desc: "Structured lessons on tenses, verbs, and syntax" },
  3: { title: "Listening Center", desc: "Leveled short stories, podcasts, and transcript tests" },
  4: { title: "Story Library", desc: "Interactive graded readers from A1 to C2" },
  5: { title: "Language Exchange", desc: "Moderated peer practice & correction rooms" },
  6: { title: "Offline Learning", desc: "Use travel packs and word sets without internet" },
  7: { title: "Study Calendar", desc: "Track daily study minutes and completed sessions" },
  8: { title: "Smart Reminders", desc: "Forgetting-curve based notification timing" },
  9: { title: "Word Comparison", desc: "Spot differences between commonly confused words" },
  10: { title: "Idioms & Proverbs", desc: "Contextual daily and cultural expressions" },
  11: { title: "Verb Conjugation Hub", desc: "Interactive conjugation tables across tenses" },
  12: { title: "Word Families", desc: "Learn noun, verb, adjective, and adverb forms together" },
  13: { title: "Cross-Language Search", desc: "Fast dictionary search across all supported languages" },
  14: { title: "Camera Translate", desc: "Scan real-world objects and printed text" },
  15: { title: "Import Study Sets", desc: "Generate study decks from your own text lists" },
  16: { title: "Custom Courses", desc: "Teachers can publish custom curricula and packs" },
  17: { title: "Goal Milestones", desc: "Time-based targets (e.g., reach B1 in 3 months)" },
  18: { title: "Exam Score Projection", desc: "Estimated exam score based on current accuracy" },
  19: { title: "Multi-Language Compare", desc: "Compare the same concept across EN, DE, FR side by side" },
  20: { title: "Collocations Analysis", desc: "Common prepositions and natural word pairings" },
};

export function getLocalizedModule(
  id: number,
  fallbackTitle: string,
  fallbackDesc: string,
  uiLang: UILanguage
) {
  if (uiLang === "tr") return { title: fallbackTitle, desc: fallbackDesc };
  return MODULE_EN[id] ?? { title: fallbackTitle, desc: fallbackDesc };
}
