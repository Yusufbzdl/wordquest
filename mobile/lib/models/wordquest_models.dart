enum CEFRLevel { a1, a2, b1, b2, c1, c2 }

extension CEFRLabel on CEFRLevel {
  String get code => name.toUpperCase();
}

class LanguageInfo {
  final String code;
  final String nameTr;
  final String nameEn;
  final String nativeName;

  const LanguageInfo({
    required this.code,
    required this.nameTr,
    required this.nameEn,
    required this.nativeName,
  });
}

class WordSense {
  final String pos;
  final String meaning;
  final String? example;

  const WordSense({
    required this.pos,
    required this.meaning,
    this.example,
  });
}

class WordItem {
  final String id;
  final String languageCode;
  final String word;
  final String translationTr;
  final String translationEn;
  final String ipa;
  final String partOfSpeech;
  final CEFRLevel cefr;
  final String exampleSentence;
  final String exampleTranslationTr;
  final String emoji;
  final List<String> collocations;
  final List<WordSense> meanings;

  const WordItem({
    required this.id,
    required this.languageCode,
    required this.word,
    required this.translationTr,
    required this.translationEn,
    required this.ipa,
    required this.partOfSpeech,
    required this.cefr,
    required this.exampleSentence,
    required this.exampleTranslationTr,
    required this.emoji,
    this.collocations = const [],
    this.meanings = const [],
  });

  String meaningFor(String appLang) {
    return appLang == 'tr' ? translationTr : translationEn;
  }
}

class WordProgress {
  final String wordId;
  final int stage; // 0..4
  final int correctCount;
  final int wrongCount;
  final int recallProbability;
  final bool verifiedBySRS;

  const WordProgress({
    required this.wordId,
    required this.stage,
    required this.correctCount,
    required this.wrongCount,
    required this.recallProbability,
    required this.verifiedBySRS,
  });
}

class IslandNode {
  final String id;
  final String nameTr;
  final String nameEn;
  final String subtitleTr;
  final String subtitleEn;
  final int requiredWords;
  final int requiredSkillAvg;

  const IslandNode({
    required this.id,
    required this.nameTr,
    required this.nameEn,
    required this.subtitleTr,
    required this.subtitleEn,
    required this.requiredWords,
    required this.requiredSkillAvg,
  });
}

class LeaderboardEntry {
  final String username;
  final String avatar;
  final String league;
  final int xp;
  final int verifiedWords;
  final bool isCurrentUser;

  const LeaderboardEntry({
    required this.username,
    required this.avatar,
    required this.league,
    required this.xp,
    required this.verifiedWords,
    this.isCurrentUser = false,
  });
}
