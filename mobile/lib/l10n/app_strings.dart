class AppStrings {
  final String navHome;
  final String navLearn;
  final String navGames;
  final String navCompete;
  final String navProfile;
  final String hello;
  final String dailyGoal;
  final String yourProgress;
  final String streak;
  final String keepGoing;
  final String continueLearning;
  final String wordOfTheDay;
  final String showMeaning;
  final String hide;
  final String islandMap;
  final String iKnow;
  final String review;
  final String dontKnow;
  final String quizTab;
  final String cardsTab;
  final String travelTab;
  final String gamesTitle;
  final String competeTitle;
  final String profileTitle;
  final String widgetPreviewTitle;

  const AppStrings({
    required this.navHome,
    required this.navLearn,
    required this.navGames,
    required this.navCompete,
    required this.navProfile,
    required this.hello,
    required this.dailyGoal,
    required this.yourProgress,
    required this.streak,
    required this.keepGoing,
    required this.continueLearning,
    required this.wordOfTheDay,
    required this.showMeaning,
    required this.hide,
    required this.islandMap,
    required this.iKnow,
    required this.review,
    required this.dontKnow,
    required this.quizTab,
    required this.cardsTab,
    required this.travelTab,
    required this.gamesTitle,
    required this.competeTitle,
    required this.profileTitle,
    required this.widgetPreviewTitle,
  });

  static const tr = AppStrings(
    navHome: 'Ana Sayfa',
    navLearn: 'Öğren',
    navGames: 'Oyunlar',
    navCompete: 'Yarış',
    navProfile: 'Profil',
    hello: 'Merhaba',
    dailyGoal: 'Günlük Hedef',
    yourProgress: 'İlerlemen',
    streak: 'Günlük Seri',
    keepGoing: 'Devam Et',
    continueLearning: 'Öğrenmeye Devam Et',
    wordOfTheDay: 'Günün Kelimesi',
    showMeaning: 'Anlamı Aç',
    hide: 'Gizle',
    islandMap: 'Etkileşimli Dil Gelişim Haritası',
    iKnow: 'Biliyorum',
    review: 'Tekrar Et',
    dontKnow: 'Bilmiyorum',
    quizTab: 'Quiz',
    cardsTab: 'Kelime Kartı',
    travelTab: 'Seyahat',
    gamesTitle: 'Oyun Merkezi',
    competeTitle: 'Canlı Yarış & Ligler',
    profileTitle: 'Profil & Widgetlar',
    widgetPreviewTitle: 'Ana Ekran Widget Tasarımı (iOS & Android)',
  );

  static const en = AppStrings(
    navHome: 'Home',
    navLearn: 'Learn',
    navGames: 'Games',
    navCompete: 'Compete',
    navProfile: 'Profile',
    hello: 'Hello',
    dailyGoal: 'Daily Goal',
    yourProgress: 'Your Progress',
    streak: 'Day Streak',
    keepGoing: 'Keep Going',
    continueLearning: 'Continue Learning',
    wordOfTheDay: 'Word of the Day',
    showMeaning: 'Show Meaning',
    hide: 'Hide',
    islandMap: 'Interactive Language Growth Map',
    iKnow: 'I Know',
    review: 'Review',
    dontKnow: "Don't Know",
    quizTab: 'Quiz',
    cardsTab: 'Flashcards',
    travelTab: 'Travel',
    gamesTitle: 'Game Center',
    competeTitle: 'Leagues & Rankings',
    profileTitle: 'Profile & Widgets',
    widgetPreviewTitle: 'Home Screen Widget (iOS & Android)',
  );

  static const de = AppStrings(
    navHome: 'Startseite',
    navLearn: 'Lernen',
    navGames: 'Spiele',
    navCompete: 'Rangliste',
    navProfile: 'Profil',
    hello: 'Hallo',
    dailyGoal: 'Tagesziel',
    yourProgress: 'Fortschritt',
    streak: 'Tages-Serie',
    keepGoing: 'Weiter',
    continueLearning: 'Weiterlernen',
    wordOfTheDay: 'Wort des Tages',
    showMeaning: 'Bedeutung',
    hide: 'Verbergen',
    islandMap: 'Sprach-Lernkarte',
    iKnow: 'Ich weiß es',
    review: 'Wiederholen',
    dontKnow: 'Unbekannt',
    quizTab: 'Quiz',
    cardsTab: 'Karten',
    travelTab: 'Reise',
    gamesTitle: 'Spielezentrum',
    competeTitle: 'Ligen & Rangliste',
    profileTitle: 'Profil & Widgets',
    widgetPreviewTitle: 'Startbildschirm-Widget (iOS & Android)',
  );

  static AppStrings of(String code) {
    switch (code) {
      case 'tr':
        return tr;
      case 'de':
        return de;
      default:
        return en;
    }
  }
}
