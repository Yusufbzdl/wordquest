import { UILanguage, WordItem } from "@/types/wordquest";
import { getCachedTranslation, isPlaceholderTranslation } from "@/lib/translate";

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
  ev1Title: string;
  ev1Status: string;
  ev2Title: string;
  ev2Status: string;
  ev3Title: string;
  ev3Status: string;
  joinEvent: string;
  leagueTiersLabel: string;
  leagueNames: [string, string, string, string, string, string, string];
  metricXP: string;
  metricWords: string;
  metricAccuracy: string;
  metricStreak: string;
  metricExam: string;
  metricGames: string;
  scopeGlobal: string;
  scopeCountry: string;
  scopeFriends: string;
  antiCheatRule: string;
  communityTitle: string;
  communityPlaceholder: string;
  sendBtn: string;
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
  playGamesSub: "12 learning games",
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
    "12 educational language games · Every correct answer updates your SRS knowledge graph.",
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
  ev1Title: "60-Second Word Hunt",
  ev1Status: "Live · 142 Players",
  ev2Title: "20-Question Speed Translation",
  ev2Status: "18:00 Session",
  ev3Title: "Weekly Hangman Tournament",
  ev3Status: "Weekend Final",
  joinEvent: "Join Event (+30 XP)",
  leagueTiersLabel: "Weekly League Tiers",
  leagueNames: ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Master", "Legend"],
  metricXP: "Total XP",
  metricWords: "Verified Words",
  metricAccuracy: "Accuracy %",
  metricStreak: "Longest Streak",
  metricExam: "Exam Score",
  metricGames: "Game Wins",
  scopeGlobal: "Global",
  scopeCountry: "Country",
  scopeFriends: "Friends",
  antiCheatRule:
    "Anti-Manipulation Rule: Rankings only count words verified through Spaced Repetition (SRS).",
  communityTitle: "Language Exchange Community (Auto-Moderated)",
  communityPlaceholder: "Write a practice sentence...",
  sendBtn: "Send",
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
  playGamesSub: "12 eğitsel oyun",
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
    "12 farklı eğitsel dil oyunu · Her doğru yanıt SRS kelime grafiğine kaydedilir.",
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
  ev1Title: "60 Saniyede Kelime Avı",
  ev1Status: "Canlı · 142 Katılımcı",
  ev2Title: "20 Soruluk Hızlı Çeviri",
  ev2Status: "18:00 Oturumu",
  ev3Title: "Haftalık Adam Asmaca Turnuvası",
  ev3Status: "Hafta Sonu Finali",
  joinEvent: "Etkinliğe Katıl (+30 XP)",
  leagueTiersLabel: "Haftalık Lig Basamakları",
  leagueNames: ["Bronz", "Gümüş", "Altın", "Platin", "Elmas", "Usta", "Efsane"],
  metricXP: "Toplam XP",
  metricWords: "Doğrulanmış Kelime",
  metricAccuracy: "Doğruluk %",
  metricStreak: "En Uzun Seri",
  metricExam: "Sınav Puanı",
  metricGames: "Oyun Başarısı",
  scopeGlobal: "Dünya",
  scopeCountry: "Ülke",
  scopeFriends: "Arkadaşlar",
  antiCheatRule:
    "Manipülasyon Önleme Kuralı: Sıralamalarda yalnızca aralıklı tekrar (SRS) algoritmasıyla doğrulanmış kelimeler esas alınır.",
  communityTitle: "Dil Değişim Topluluğu (Otomatik Moderasyonlu)",
  communityPlaceholder: "Pratik odasına mesaj yaz...",
  sendBtn: "Gönder",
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
  playGamesSub: "12 Lernspiele",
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
  competeTitle: "Live-Wettbewerbe, Ligen & Community",
  competeDesc: "Belohnungen basieren ausschließlich auf Lernfortschritt — kein Pay-to-Win.",
  ev1Title: "60-Sekunden-Wortsuche",
  ev1Status: "Live · 142 Teilnehmer",
  ev2Title: "20-Fragen-Schnellübersetzung",
  ev2Status: "18:00 Sitzung",
  ev3Title: "Wöchentliches Galgenmännchen-Turnier",
  ev3Status: "Wochenend-Finale",
  joinEvent: "Teilnehmen (+30 XP)",
  leagueTiersLabel: "Wöchentliche Liga-Stufen",
  leagueNames: ["Bronze", "Silber", "Gold", "Platin", "Diamant", "Meister", "Legende"],
  metricXP: "Gesamt-XP",
  metricWords: "Verifizierte Wörter",
  metricAccuracy: "Genauigkeit %",
  metricStreak: "Längste Serie",
  metricExam: "Prüfungspunktzahl",
  metricGames: "Spielsiege",
  scopeGlobal: "Weltweit",
  scopeCountry: "Land",
  scopeFriends: "Freunde",
  antiCheatRule:
    "Anti-Manipulations-Regel: Es zählen nur durch Spaced Repetition (SRS) verifizierte Wörter.",
  communityTitle: "Sprachaustausch-Community (Moderiert)",
  communityPlaceholder: "Übungssatz schreiben...",
  sendBtn: "Senden",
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
  managementSection: "Gestion & Configuration",
  onboardingWizard: "Assistant Niveau & Objectif",
  teacherPanel: "Espace Enseignant",
  adminPanel: "Administration",
  nativeLangLabel: "Langue de l'app",
  targetLangLabel: "Apprentissage",
  searchPlaceholder: "Rechercher mots, examens ou jeux...",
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
  gamesCenterTitle: "Centre de jeux — Apprendre en jouant",
  competeTitle: "Compétitions, Ligues & Communauté",
  competeDesc: "Les récompenses dépendent uniquement de vos progrès — zéro pay-to-win.",
  ev1Title: "Chasse aux mots (60s)",
  ev1Status: "En direct · 142 joueurs",
  ev2Title: "Traduction rapide (20 questions)",
  ev2Status: "Session 18h00",
  ev3Title: "Tournoi du Pendu",
  ev3Status: "Finale du week-end",
  joinEvent: "Rejoindre (+30 XP)",
  leagueTiersLabel: "Niveaux de Ligue",
  leagueNames: ["Bronze", "Argent", "Or", "Platine", "Diamant", "Maître", "Légende"],
  metricXP: "XP Total",
  metricWords: "Mots vérifiés",
  metricAccuracy: "Précision %",
  metricStreak: "Meilleure série",
  metricExam: "Score examen",
  metricGames: "Victoires",
  scopeGlobal: "Monde",
  scopeCountry: "Pays",
  scopeFriends: "Amis",
  antiCheatRule: "Seuls les mots vérifiés par SRS comptent dans le classement.",
  communityTitle: "Communauté d'échange linguistique",
  communityPlaceholder: "Écrire une phrase...",
  sendBtn: "Envoyer",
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
  managementSection: "Gestión y Configuración",
  onboardingWizard: "Asistente de Nivel",
  teacherPanel: "Panel de Profesor",
  adminPanel: "Panel de Admin",
  nativeLangLabel: "Idioma de la app",
  targetLangLabel: "Aprendiendo",
  searchPlaceholder: "Buscar palabras, exámenes o juegos...",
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
  gamesCenterTitle: "Centro de Juegos — Aprende Jugando",
  competeTitle: "Competiciones en Vivo, Ligas y Comunidad",
  competeDesc: "Las recompensas se basan solo en tu aprendizaje — sin pay-to-win.",
  ev1Title: "Búsqueda de palabras (60s)",
  ev1Status: "En vivo · 142 jugadores",
  ev2Title: "Traducción rápida (20 preguntas)",
  ev2Status: "Sesión 18:00",
  ev3Title: "Torneo Semanal del Ahorcado",
  ev3Status: "Final de fin de semana",
  joinEvent: "Unirse (+30 XP)",
  leagueTiersLabel: "Divisiones Semanales",
  leagueNames: ["Bronce", "Plata", "Oro", "Platino", "Diamante", "Maestro", "Leyenda"],
  metricXP: "XP Total",
  metricWords: "Palabras verificadas",
  metricAccuracy: "Precisión %",
  metricStreak: "Mejor racha",
  metricExam: "Nota de examen",
  metricGames: "Victorias",
  scopeGlobal: "Global",
  scopeCountry: "País",
  scopeFriends: "Amigos",
  antiCheatRule: "Solo cuentan las palabras verificadas mediante SRS.",
  communityTitle: "Comunidad de intercambio de idiomas",
  communityPlaceholder: "Escribe una frase...",
  sendBtn: "Enviar",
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
  managementSection: "الإدارة والإعداد",
  teacherPanel: "لوحة المعلم",
  adminPanel: "لوحة الإدارة",
  nativeLangLabel: "لغة التطبيق",
  targetLangLabel: "تتعلم",
  searchPlaceholder: "ابحث عن كلمات أو اختبارات أو ألعاب...",
  hello: "مرحباً",
  dailyGoal: "الهدف اليومي",
  yourProgress: "تقدمك",
  continueLearning: "مواصلة التعلم",
  addLanguage: "إضافة لغة",
  streak: "السلسلة اليومية",
  startStudying: "متابعة",
  wordOfTheDay: "كلمة اليوم",
  revealMeaning: "عرض المعنى",
  hideMeaning: "إخفاء",
  learnCenterTitle: "مركز التعلم والامتحانات",
  gamesCenterTitle: "مركز الألعاب — تعلّم باللعب",
  competeTitle: "المسابقات المباشرة والدوريات والمجتمع",
  competeDesc: "المكافآت تعتمد فقط على التقدم في التعلم دون أي أفضلية مدفوعة.",
  ev1Title: "البحث عن الكلمات (60 ثانية)",
  ev1Status: "مباشر · 142 مشارك",
  ev2Title: "ترجمة سريعة (20 سؤالاً)",
  ev2Status: "جلسة 18:00",
  ev3Title: "بطولة المشنقة الأسبوعية",
  ev3Status: "نهائي نهاية الأسبوع",
  joinEvent: "انضم (+30 XP)",
  leagueTiersLabel: "مستويات الدوري الأسبوعي",
  leagueNames: ["برونزي", "فضي", "ذهبي", "بلاتيني", "ماسي", "أستاذ", "أسطورة"],
  metricXP: "إجمالي XP",
  metricWords: "كلمات موثقة",
  metricAccuracy: "الدقة %",
  metricStreak: "أطول سلسلة",
  metricExam: "نتيجة الاختبار",
  metricGames: "انتصارات الألعاب",
  scopeGlobal: "عالمي",
  scopeCountry: "الدولة",
  scopeFriends: "الأصدقاء",
  antiCheatRule: "تُحتسب فقط الكلمات الموثقة عبر نظام التكرار المتباعد (SRS).",
  communityTitle: "مجتمع تبادل اللغات",
  communityPlaceholder: "اكتب جملة للتدريب...",
  sendBtn: "إرسال",
  chooseNativeTitle: "اختر لغة التطبيق",
  continueBtn: "متابعة",
  backBtn: "رجوع",
};

const JA_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "ホーム",
  navLearn: "学習",
  navGames: "ゲーム",
  navCompete: "ランキング",
  navProfile: "プロフィール",
  managementSection: "管理と設定",
  onboardingWizard: "レベル診断",
  teacherPanel: "教師パネル",
  adminPanel: "管理パネル",
  nativeLangLabel: "アプリ言語",
  targetLangLabel: "学習中",
  searchPlaceholder: "単語、試験、ゲームを検索...",
  hello: "こんにちは",
  dailyGoal: "今日の目標",
  yourProgress: "進捗状況",
  continueLearning: "学習を続ける",
  addLanguage: "言語を追加",
  streak: "連続学習",
  startStudying: "続ける",
  gamesWorld: "ゲーム",
  wordOfTheDay: "今日の単語",
  revealMeaning: "意味を見る",
  hideMeaning: "隠す",
  learnCenterTitle: "学習・試験センター",
  gamesCenterTitle: "ゲームセンター — 遊びながら学ぶ",
  competeTitle: "ライブ大会・リーグ・コミュニティ",
  competeDesc: "報酬は学習成果のみに基づきます（課金優遇なし）。",
  ev1Title: "60秒ワードハント",
  ev1Status: "開催中 · 142人参加",
  ev2Title: "20問スピード翻訳",
  ev2Status: "18:00 セッション",
  ev3Title: "週間ハングマン大会",
  ev3Status: "週末決勝",
  joinEvent: "参加する (+30 XP)",
  leagueTiersLabel: "週間リーグランク",
  leagueNames: ["ブロンズ", "シルバー", "ゴールド", "プラチナ", "ダイヤ", "マスター", "レジェンド"],
  metricXP: "合計XP",
  metricWords: "習得済み単語",
  metricAccuracy: "正答率 %",
  metricStreak: "最長連続記録",
  metricExam: "試験スコア",
  metricGames: "勝利数",
  scopeGlobal: "世界",
  scopeCountry: "国内",
  scopeFriends: "フレンド",
  antiCheatRule: "SRSで検証された単語のみがランキングに反映されます。",
  communityTitle: "言語交換コミュニティ",
  communityPlaceholder: "練習文を入力...",
  sendBtn: "送信",
  chooseNativeTitle: "アプリの言語を選択",
  continueBtn: "次へ",
  backBtn: "戻る",
};

const KO_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "홈",
  navLearn: "학습",
  navGames: "게임",
  navCompete: "경쟁",
  navProfile: "프로필",
  managementSection: "관리 및 설정",
  onboardingWizard: "레벨 테스트",
  teacherPanel: "교사 패널",
  adminPanel: "관리자 패널",
  nativeLangLabel: "앱 언어",
  targetLangLabel: "학습 중",
  searchPlaceholder: "단어, 시험 또는 게임 검색...",
  hello: "안녕하세요",
  dailyGoal: "오늘의 목표",
  yourProgress: "내 진행도",
  continueLearning: "학습 계속하기",
  addLanguage: "언어 추가",
  streak: "연속 학습",
  startStudying: "계속하기",
  gamesWorld: "게임",
  wordOfTheDay: "오늘의 단어",
  revealMeaning: "뜻 보기",
  hideMeaning: "숨기기",
  learnCenterTitle: "학습 및 시험 센터",
  gamesCenterTitle: "게임 센터 — 놀면서 배우기",
  competeTitle: "실시간 대회, 리그 및 커뮤니티",
  competeDesc: "보상은 오직 학습 성과에 따라 지급됩니다.",
  ev1Title: "60초 단어 찾기",
  ev1Status: "진행 중 · 142명 참여",
  ev2Title: "20문제 스피드 번역",
  ev2Status: "18:00 세션",
  ev3Title: "주간 행맨 토너먼트",
  ev3Status: "주말 결승",
  joinEvent: "참가하기 (+30 XP)",
  leagueTiersLabel: "주간 리그 등급",
  leagueNames: ["브론즈", "실버", "골드", "플래티넘", "다이아", "마스터", "레전드"],
  metricXP: "총 XP",
  metricWords: "검증된 단어",
  metricAccuracy: "정확도 %",
  metricStreak: "최장 연속",
  metricExam: "시험 점수",
  metricGames: "게임 승리",
  scopeGlobal: "글로벌",
  scopeCountry: "국가",
  scopeFriends: "친구",
  antiCheatRule: "SRS로 검증된 단어만 순위에 반영됩니다.",
  communityTitle: "언어 교환 커뮤니티",
  communityPlaceholder: "연습 문장을 입력하세요...",
  sendBtn: "전송",
  chooseNativeTitle: "앱 언어 선택",
  continueBtn: "계속",
  backBtn: "뒤로",
};

const ZH_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "首页",
  navLearn: "学习",
  navGames: "游戏",
  navCompete: "竞赛",
  navProfile: "个人中心",
  managementSection: "管理与设置",
  onboardingWizard: "水平测试",
  teacherPanel: "教师面板",
  adminPanel: "管理面板",
  nativeLangLabel: "应用语言",
  targetLangLabel: "正在学习",
  searchPlaceholder: "搜索单词、考试或游戏...",
  hello: "你好",
  dailyGoal: "每日目标",
  yourProgress: "学习进度",
  continueLearning: "继续学习",
  addLanguage: "添加语言",
  streak: "连续打卡",
  startStudying: "继续",
  gamesWorld: "游戏",
  wordOfTheDay: "每日一词",
  revealMeaning: "显示释义",
  hideMeaning: "隐藏",
  learnCenterTitle: "学习与考试中心",
  gamesCenterTitle: "游戏中心 — 边玩边学",
  competeTitle: "实时竞赛、联赛与社区",
  competeDesc: "奖励完全基于学习成果，绝无付费优势。",
  ev1Title: "60秒寻词挑战",
  ev1Status: "进行中 · 142人参与",
  ev2Title: "20题极速翻译",
  ev2Status: "18:00 场次",
  ev3Title: "每周猜词锦标赛",
  ev3Status: "周末决赛",
  joinEvent: "立即参加 (+30 XP)",
  leagueTiersLabel: "每周联赛等级",
  leagueNames: ["青铜", "白银", "黄金", "铂金", "钻石", "大师", "传奇"],
  metricXP: "总 XP",
  metricWords: "已验证单词",
  metricAccuracy: "准确率 %",
  metricStreak: "最长连胜",
  metricExam: "考试成绩",
  metricGames: "游戏胜场",
  scopeGlobal: "全球",
  scopeCountry: "国家",
  scopeFriends: "好友",
  antiCheatRule: "仅统计通过间隔重复 (SRS) 验证的单词。",
  communityTitle: "语言交换社区",
  communityPlaceholder: "输入练习句子...",
  sendBtn: "发送",
  chooseNativeTitle: "选择应用语言",
  continueBtn: "继续",
  backBtn: "返回",
};

const RU_STRINGS: UIStrings = {
  ...EN_STRINGS,
  navHome: "Главная",
  navLearn: "Учить",
  navGames: "Игры",
  navCompete: "Соревнования",
  navProfile: "Профиль",
  managementSection: "Управление",
  onboardingWizard: "Тест уровня",
  teacherPanel: "Панель учителя",
  adminPanel: "Админ-панель",
  nativeLangLabel: "Язык приложения",
  targetLangLabel: "Изучаю",
  searchPlaceholder: "Поиск слов, экзаменов или игр...",
  hello: "Привет",
  dailyGoal: "Цель на день",
  yourProgress: "Ваш прогресс",
  continueLearning: "Продолжить обучение",
  addLanguage: "Добавить язык",
  streak: "Серия дней",
  startStudying: "Продолжить",
  gamesWorld: "Игры",
  wordOfTheDay: "Слово дня",
  revealMeaning: "Показать перевод",
  hideMeaning: "Скрыть",
  learnCenterTitle: "Центр обучения и экзаменов",
  gamesCenterTitle: "Игровой центр — Учись играя",
  competeTitle: "Соревнования, лиги и сообщество",
  competeDesc: "Награды зависят только от ваших успехов в обучении.",
  ev1Title: "Поиск слов за 60 сек",
  ev1Status: "Идёт · 142 участника",
  ev2Title: "Быстрый перевод (20 вопросов)",
  ev2Status: "Сессия 18:00",
  ev3Title: "Еженедельный турнир «Виселица»",
  ev3Status: "Финал выходных",
  joinEvent: "Участвовать (+30 XP)",
  leagueTiersLabel: "Еженедельные лиги",
  leagueNames: ["Бронза", "Серебро", "Золото", "Платина", "Алмаз", "Мастер", "Легенда"],
  metricXP: "Всего XP",
  metricWords: "Проверенные слова",
  metricAccuracy: "Точность %",
  metricStreak: "Лучшая серия",
  metricExam: "Балл экзамена",
  metricGames: "Победы в играх",
  scopeGlobal: "Мир",
  scopeCountry: "Страна",
  scopeFriends: "Друзья",
  antiCheatRule: "В рейтинге учитываются только слова, подтверждённые системой SRS.",
  communityTitle: "Сообщество языкового обмена",
  communityPlaceholder: "Напишите предложение...",
  sendBtn: "Отправить",
  chooseNativeTitle: "Выберите язык приложения",
  continueBtn: "Далее",
  backBtn: "Назад",
};

export const UI_STRINGS: Record<UILanguage, UIStrings> = {
  tr: TR_STRINGS,
  en: EN_STRINGS,
  de: DE_STRINGS,
  fr: FR_STRINGS,
  es: ES_STRINGS,
  ar: AR_STRINGS,
  ja: JA_STRINGS,
  ko: KO_STRINGS,
  zh: ZH_STRINGS,
  ru: RU_STRINGS,
};

export function getWordMeaningInNative(
  word: WordItem,
  nativeLang: UILanguage
): string {
  // 1. Önce kullanıcının ana dili için önbelleğe alınmış canlı çeviriye bak
  if (word.languageCode !== nativeLang) {
    const cached = getCachedTranslation(word.languageCode, nativeLang, word.word);
    if (cached && !isPlaceholderTranslation(word.word, cached)) return cached;
  }

  // 2. Küratörlü alanlardan gerçek çeviriyi seç (sahte "word (A1 #1)" şablonunu asla döndürme)
  if (nativeLang === "tr") {
    if (!isPlaceholderTranslation(word.word, word.translationTr)) {
      return word.translationTr;
    }
    if (!isPlaceholderTranslation(word.word, word.translationEn)) {
      return word.translationEn;
    }
    return word.meanings?.[0]?.meaning ?? "Çeviri getiriliyor...";
  }

  if (!isPlaceholderTranslation(word.word, word.translationEn)) {
    return word.translationEn;
  }
  if (!isPlaceholderTranslation(word.word, word.translationTr)) {
    return word.translationTr;
  }
  return word.meanings?.[0]?.meaning ?? "Translating...";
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
