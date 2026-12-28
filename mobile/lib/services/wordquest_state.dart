import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../data/sample_data.dart';
import '../models/wordquest_models.dart';
import 'live_dict_client.dart';

class WordQuestState extends ChangeNotifier {
  bool isDarkMode = true;
  String appLanguage = 'tr'; // tr, en, de
  String activeTargetLanguage = 'en';
  int streakDays = 12;
  int totalXP = 2200;
  int totalCoins = 1250;
  int dailyGoal = 25;
  int todayLearned = 18;
  int skillAvg = 53;

  final Map<String, List<WordItem>> _loadedPacks = {};
  final Set<String> _loadingLangs = {};
  final Map<String, String> mnemonics = {};
  final List<String> minedSentences = [];
  final Map<String, List<WordSense>> _liveSensesCache = {};
  final Map<String, String> _translationCache = {};
  final Set<String> _translatingKeys = {};

  static const Set<String> _junkTokens = {
    'don', 'didn', 'doesn', 'isn', 'wasn', 'aren', 'weren',
    'haven', 'hasn', 'hadn', 'won', 'wouldn', 'couldn', 'shouldn',
    'll', 've', 're', 'uh', 'um', 'hmm', 'ah', 'eh', 'oh',
    'mr', 'mrs', 'ms', 'dr', 'st',
  };

  bool _isValidToken(String raw) {
    final w = raw.trim();
    if (w.length < 2) return false;
    if (w.contains("'") || w.contains('’') || w.endsWith('.')) return false;
    if (w.contains('--') || w.startsWith('-') || w.endsWith('-')) return false;
    if (_junkTokens.contains(w.toLowerCase())) return false;
    if (w.contains('http') || w.contains('.net') || w.contains('.com')) return false;
    return true;
  }

  final Map<String, WordProgress> wordProgress = {
    'en_1': const WordProgress(
      wordId: 'en_1',
      stage: 4,
      correctCount: 18,
      wrongCount: 2,
      recallProbability: 92,
      verifiedBySRS: true,
    ),
    'en_3': const WordProgress(
      wordId: 'en_3',
      stage: 3,
      correctCount: 6,
      wrongCount: 1,
      recallProbability: 86,
      verifiedBySRS: true,
    ),
  };

  WordQuestState() {
    ensurePackLoaded(activeTargetLanguage);
  }

  CEFRLevel _parseCEFR(String s) {
    switch (s) {
      case 'A1':
        return CEFRLevel.a1;
      case 'A2':
        return CEFRLevel.a2;
      case 'B1':
        return CEFRLevel.b1;
      case 'B2':
        return CEFRLevel.b2;
      case 'C1':
        return CEFRLevel.c1;
      default:
        return CEFRLevel.c2;
    }
  }

  Future<void> ensurePackLoaded(String code) async {
    if (_loadedPacks.containsKey(code) || _loadingLangs.contains(code)) return;
    _loadingLangs.add(code);
    try {
      final raw = await rootBundle.loadString('assets/vocab/$code.json');
      final decoded = jsonDecode(raw) as Map<String, dynamic>;
      final rows = (decoded['words'] as List<dynamic>? ?? []);
      final existing = mobileWordBank
          .where((w) => w.languageCode == code)
          .map((w) => w.word.toLowerCase())
          .toSet();

      final items = <WordItem>[];
      for (final r in rows) {
        final tuple = r as List<dynamic>;
        final word = tuple[0].toString();
        if (!_isValidToken(word)) continue;
        if (existing.contains(word.toLowerCase())) continue;
        final cefrStr = tuple[1].toString();
        final rank = tuple[2] as int;
        items.add(WordItem(
          id: '${code}_freq_$rank',
          languageCode: code,
          word: word,
          translationTr: '',
          translationEn: '',
          ipa: '/${word.toLowerCase()}/',
          partOfSpeech: 'noun',
          cefr: _parseCEFR(cefrStr),
          exampleSentence: '',
          exampleTranslationTr: '',
          emoji: '📘',
        ));
      }
      _loadedPacks[code] = items;
      notifyListeners();
    } catch (_) {
      // Fallback to curated bank
    } finally {
      _loadingLangs.remove(code);
    }
  }

  void toggleTheme() {
    isDarkMode = !isDarkMode;
    notifyListeners();
  }

  void setAppLanguage(String code) {
    appLanguage = code;
    notifyListeners();
  }

  void setTargetLanguage(String code) {
    activeTargetLanguage = code;
    ensurePackLoaded(code);
    notifyListeners();
  }

  String _transKey(WordItem w) =>
      '${w.languageCode}|$appLanguage|${w.word.toLowerCase()}';

  String? getCachedTranslation(WordItem word) =>
      _translationCache[_transKey(word)];

  String getWordMeaning(WordItem word) {
    final cached = _translationCache[_transKey(word)];
    if (cached != null && cached.isNotEmpty) return cached;
    final curated = word.meaningFor(appLanguage);
    if (curated.isNotEmpty) return curated;
    return appLanguage == 'tr' ? 'Çeviri getiriliyor...' : 'Translating...';
  }

  Future<String?> fetchWordTranslation(WordItem word) async {
    if (word.languageCode == appLanguage) return null;
    final key = _transKey(word);
    if (_translationCache.containsKey(key)) return _translationCache[key];
    if (_translatingKeys.contains(key)) return null;
    _translatingKeys.add(key);
    try {
      final url =
          'https://api.mymemory.translated.net/get?q=${Uri.encodeComponent(word.word)}&langpair=${Uri.encodeComponent(word.languageCode)}|${Uri.encodeComponent(appLanguage)}';
      final body = await fetchJsonString(url);
      if (body == null || body.isEmpty) return null;
      final decoded = jsonDecode(body) as Map<String, dynamic>;
      if (decoded['quotaFinished'] == true) return null;
      final text = (decoded['responseData']?['translatedText'] ?? '')
          .toString()
          .trim();
      if (text.isEmpty || text.toLowerCase() == word.word.toLowerCase()) {
        return null;
      }
      _translationCache[key] = text;
      notifyListeners();
      return text;
    } catch (_) {
      return null;
    } finally {
      _translatingKeys.remove(key);
    }
  }

  List<WordItem> get activeWords {
    final curated = mobileWordBank
        .where((w) => w.languageCode == activeTargetLanguage)
        .toList();
    final pack = _loadedPacks[activeTargetLanguage] ?? const <WordItem>[];
    final combined = [...curated, ...pack];
    if (combined.isEmpty) {
      return List<WordItem>.from(mobileWordBank)
        ..sort((a, b) => a.cefr.index.compareTo(b.cefr.index));
    }
    // Önce GERÇEK çevirisi olan küratörlü/önbellekli kelimeleri göster; sonra frekans sırasına göre sırala
    combined.sort((a, b) {
      final aHas = (a.hasRealTranslation || _translationCache.containsKey(_transKey(a))) ? 0 : 1;
      final bHas = (b.hasRealTranslation || _translationCache.containsKey(_transKey(b))) ? 0 : 1;
      if (aHas != bHas) return aHas - bHas;
      return a.cefr.index.compareTo(b.cefr.index);
    });
    return combined;
  }

  List<WordItem> get translatedWords {
    final real = activeWords
        .where((w) => w.hasRealTranslation || _translationCache.containsKey(_transKey(w)))
        .toList();
    return real.isNotEmpty ? real : List<WordItem>.from(mobileWordBank);
  }

  static const int levelWordTarget = 1000;
  static const int levelPassAccuracyPct = 70;
  static const int quizMinQuestions = 20;

  int get overallAccuracyPct {
    int correct = 0;
    int wrong = 0;
    for (final p in wordProgress.values) {
      correct += p.correctCount;
      wrong += p.wrongCount;
    }
    final total = correct + wrong;
    if (total == 0) return 0;
    return ((correct / total) * 100).round();
  }

  // Kullanıcı her zaman A2'den başlar; üst seviyeye geçiş için 1000+ kelime ve >= %70 bilme oranı gerekir
  CEFRLevel get currentLevel {
    final acc = overallAccuracyPct;
    final words = verifiedWordCount;
    if (words >= 4000 && acc >= levelPassAccuracyPct) return CEFRLevel.c2;
    if (words >= 3000 && acc >= levelPassAccuracyPct) return CEFRLevel.c1;
    if (words >= 2000 && acc >= levelPassAccuracyPct) return CEFRLevel.b2;
    if (words >= 1000 && acc >= levelPassAccuracyPct) return CEFRLevel.b1;
    return CEFRLevel.a2;
  }

  CEFRLevel? get nextLevel {
    switch (currentLevel) {
      case CEFRLevel.a1:
        return CEFRLevel.a2;
      case CEFRLevel.a2:
        return CEFRLevel.b1;
      case CEFRLevel.b1:
        return CEFRLevel.b2;
      case CEFRLevel.b2:
        return CEFRLevel.c1;
      case CEFRLevel.c1:
        return CEFRLevel.c2;
      case CEFRLevel.c2:
        return null;
    }
  }

  int get currentLevelWordTarget {
    switch (currentLevel) {
      case CEFRLevel.a1:
        return 500;
      case CEFRLevel.a2:
        return 1000;
      case CEFRLevel.b1:
        return 2000;
      case CEFRLevel.b2:
        return 3000;
      case CEFRLevel.c1:
        return 4000;
      case CEFRLevel.c2:
        return 5000;
    }
  }

  bool get canAdvanceLevel =>
      verifiedWordCount >= currentLevelWordTarget &&
      overallAccuracyPct >= levelPassAccuracyPct;

  List<WordItem> get levelMatchedWords {
    final base = activeWords;
    final minIdx = currentLevel.index;
    final fromCurrentUp = base.where((w) => w.cefr.index >= minIdx).toList();
    final belowCurrent = base.where((w) => w.cefr.index < minIdx).toList();
    return [...fromCurrentUp, ...belowCurrent];
  }

  int get verifiedWordCount =>
      wordProgress.values.where((p) => p.verifiedBySRS).length;

  void recordWordAttempt(WordItem word, bool isCorrect) {
    final prev = wordProgress[word.id];
    final nextStage = isCorrect
        ? ((prev?.stage ?? 0) + 1).clamp(0, 4)
        : ((prev?.stage ?? 0) - 1).clamp(0, 4);
    final correct = (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0);
    final wrong = (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1);
    final total = correct + wrong;
    final recall = total == 0 ? 50 : ((correct / total) * 100).round();

    wordProgress[word.id] = WordProgress(
      wordId: word.id,
      stage: nextStage,
      correctCount: correct,
      wrongCount: wrong,
      recallProbability: recall,
      verifiedBySRS: (prev?.verifiedBySRS ?? false) || isCorrect,
    );

    if (isCorrect) {
      totalXP += 15;
      totalCoins += 5;
      todayLearned += 1;
      skillAvg = (skillAvg + 1).clamp(0, 100);
    } else {
      totalXP += 4;
    }
    notifyListeners();
  }

  void addReward(int xp, int coins) {
    totalXP += xp;
    totalCoins += coins;
    notifyListeners();
  }

  bool spendCoins(int amount) {
    if (totalCoins < amount) return false;
    totalCoins -= amount;
    notifyListeners();
    return true;
  }

  void applyPlacementResult(CEFRLevel level) {
    final map = {
      CEFRLevel.a1: 20,
      CEFRLevel.a2: 35,
      CEFRLevel.b1: 50,
      CEFRLevel.b2: 65,
      CEFRLevel.c1: 78,
      CEFRLevel.c2: 90,
    };
    skillAvg = map[level] ?? 30;
    notifyListeners();
  }

  void saveMnemonic(String wordId, String note) {
    final trimmed = note.trim();
    if (trimmed.isEmpty) {
      mnemonics.remove(wordId);
    } else {
      mnemonics[wordId] = trimmed;
    }
    notifyListeners();
  }

  bool mineSentence(String sentence) {
    final trimmed = sentence.trim();
    if (trimmed.isEmpty || minedSentences.contains(trimmed)) return false;
    minedSentences.insert(0, trimmed);
    totalXP += 10;
    totalCoins += 5;
    notifyListeners();
    return true;
  }

  List<WordSense> getCachedLiveSenses(String word) =>
      _liveSensesCache[word.toLowerCase()] ?? const [];

  Future<List<WordSense>> fetchLiveSenses(WordItem item) async {
    final key = item.word.toLowerCase();
    if (_liveSensesCache.containsKey(key)) {
      return _liveSensesCache[key]!;
    }
    if (item.languageCode != 'en') return const [];
    try {
      final url =
          'https://api.dictionaryapi.dev/api/v2/entries/en/${Uri.encodeComponent(key)}';
      final body = await fetchJsonString(url);
      if (body == null || body.isEmpty) return const [];
      final decoded = jsonDecode(body);
      if (decoded is! List || decoded.isEmpty) return const [];
      final meanings = (decoded[0]['meanings'] as List<dynamic>? ?? []);
      final senses = <WordSense>[];
      for (final m in meanings) {
        final pos = (m['partOfSpeech'] ?? 'noun').toString();
        final defs = (m['definitions'] as List<dynamic>? ?? []);
        for (final d in defs.take(2)) {
          final defText = (d['definition'] ?? '').toString();
          if (defText.isEmpty) continue;
          senses.add(WordSense(
            pos: pos,
            meaning: defText,
            example: d['example']?.toString(),
          ));
        }
      }
      _liveSensesCache[key] = senses.take(5).toList();
      notifyListeners();
      return _liveSensesCache[key]!;
    } catch (_) {
      return const [];
    }
  }
}
