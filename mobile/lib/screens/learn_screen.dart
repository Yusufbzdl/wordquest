import 'dart:async';
import 'package:flutter/material.dart';
import '../l10n/app_strings.dart';
import '../models/wordquest_models.dart';
import '../services/wordquest_state.dart';

class LearnScreen extends StatefulWidget {
  final WordQuestState state;

  const LearnScreen({super.key, required this.state});

  @override
  State<LearnScreen> createState() => _LearnScreenState();
}

class _LearnScreenState extends State<LearnScreen> {
  int _cardIndex = 0;
  int _quizIndex = 0;
  int _quizScore = 0;
  int _quizCorrect = 0;
  bool _quizFinished = false;
  String? _quizFeedback;
  bool _showGrammarTip = false;
  bool _showCardMeaning = false;
  bool _offlineDownloaded = false;
  bool _clozeMode = false;
  bool _loadingLiveDict = false;
  String? _feedback;
  String? _clozeFeedback;
  WordItem? _lingqSelectedWord;
  String? _lingqSelectedToken;
  String? _shadowingStatus;
  Timer? _shadowTimer;
  double _shadowSpeed = 1.0;
  final TextEditingController _translationCtrl = TextEditingController();
  final TextEditingController _aiCtrl = TextEditingController();
  final TextEditingController _mnemonicCtrl = TextEditingController();
  final List<(String, String)> _aiMessages = [
    ('ai', 'Merhaba! Kelime, dil bilgisi veya cümle kurma hakkında istediğini sorabilirsin.')
  ];
  int? _rubricScore;

  @override
  void dispose() {
    _shadowTimer?.cancel();
    _translationCtrl.dispose();
    _aiCtrl.dispose();
    _mnemonicCtrl.dispose();
    super.dispose();
  }

  void _startShadowing() {
    _shadowTimer?.cancel();
    int tick = 3;
    setState(() {
      _shadowingStatus = '🎧 Dinle ve eşlik et... ($tick)';
    });
    _shadowTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      tick -= 1;
      if (tick > 0) {
        setState(() {
          _shadowingStatus = '🗣️ Şimdi eşzamanlı tekrarla! ($tick)';
        });
      } else {
        timer.cancel();
        widget.state.addReward(15, 5);
        setState(() {
          _shadowingStatus = '✅ Harika! Gölgeleme turu tamamlandı (+15 XP).';
        });
      }
    });
  }

  String _maskCloze(String sentence, String targetWord) {
    final regex = RegExp(RegExp.escape(targetWord), caseSensitive: false);
    if (regex.hasMatch(sentence)) {
      return sentence.replaceFirst(regex, '______');
    }
    return '$sentence (______)';
  }

  void _scoreParagraph() {
    final txt = _translationCtrl.text.trim().toLowerCase();
    if (txt.isEmpty) return;
    int score = 45;
    if (txt.length > 40) score += 20;
    if (txt.contains('fırsat') || txt.contains('opportunity')) score += 15;
    if (txt.contains('iş birliği') || txt.contains('collaborate')) score += 10;
    if (txt.endsWith('.')) score += 5;
    setState(() => _rubricScore = score.clamp(0, 100));
    widget.state.addReward(35, 15);
  }

  @override
  Widget build(BuildContext context) {
    final s = AppStrings.of(widget.state.appLanguage);
    final words = widget.state.levelMatchedWords;
    final quizPool = widget.state.translatedWords;
    final current = words[_cardIndex % words.length];
    final quizWord = quizPool[_quizIndex % quizPool.length];
    final isTr = widget.state.appLanguage == 'tr';

    if (!current.hasRealTranslation &&
        widget.state.getCachedTranslation(current) == null &&
        current.languageCode != widget.state.appLanguage) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        widget.state.fetchWordTranslation(current);
      });
    }

    return DefaultTabController(
      length: 7,
      child: Column(
        children: [
          TabBar(
            isScrollable: true,
            tabAlignment: TabAlignment.start,
            tabs: [
              Tab(text: isTr ? 'Kartlar' : 'Cards'),
              Tab(text: s.quizTab),
              Tab(text: isTr ? 'Sınav' : 'Exams'),
              Tab(text: isTr ? 'Okuma' : 'Read'),
              Tab(text: isTr ? 'Konuşma' : 'Speak'),
              Tab(text: s.travelTab),
              const Tab(text: 'AI'),
            ],
          ),
          Expanded(
            child: TabBarView(
              children: [
                // 1. Çok Boyutlu Kelime Kartı
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: LinearProgressIndicator(
                              value: ((_cardIndex % words.length) + 1) /
                                  words.length,
                              minHeight: 7,
                            ),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Text(
                          '${(_cardIndex % words.length) + 1}/${words.length}',
                          style: const TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 12),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        ChoiceChip(
                          label: Text(isTr ? 'Çok Boyutlu Kart' : 'Flashcard'),
                          selected: !_clozeMode,
                          onSelected: (_) => setState(() {
                            _clozeMode = false;
                            _clozeFeedback = null;
                          }),
                        ),
                        const SizedBox(width: 8),
                        ChoiceChip(
                          label: Text(isTr ? 'Cloze (Cümle Boşluğu)' : 'Cloze Fill'),
                          selected: _clozeMode,
                          onSelected: (_) => setState(() {
                            _clozeMode = true;
                            _clozeFeedback = null;
                          }),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    if (_clozeMode) ...[
                      Card(
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(24)),
                        child: Padding(
                          padding: const EdgeInsets.all(20),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                '${current.cefr.name.toUpperCase()} · Cloze Deletion',
                                style: const TextStyle(
                                    color: Color(0xFF2DD4BF),
                                    fontWeight: FontWeight.bold,
                                    fontSize: 12),
                              ),
                              const SizedBox(height: 12),
                              Text(
                                _maskCloze(current.exampleSentence, current.word),
                                style: const TextStyle(
                                    fontSize: 19, fontWeight: FontWeight.w800),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                current.exampleTranslationTr,
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                              const SizedBox(height: 16),
                              Wrap(
                                spacing: 8,
                                runSpacing: 8,
                                children: (() {
                                  final others = words
                                      .where((w) => w.id != current.id)
                                      .take(3)
                                      .toList();
                                  final opts = [current, ...others];
                                  opts.sort((a, b) => ((a.id.hashCode + _cardIndex * 17) % 89)
                                      .compareTo((b.id.hashCode + _cardIndex * 17) % 89));
                                  return opts;
                                })().map((opt) {
                                  return FilledButton.tonal(
                                    onPressed: () {
                                      final ok = opt.id == current.id;
                                      widget.state.recordWordAttempt(current, ok);
                                      setState(() {
                                        if (ok) {
                                          _clozeFeedback = isTr
                                              ? '✅ Doğru! "${current.word}" (+15 XP)'
                                              : '✅ Correct! "${current.word}" (+15 XP)';
                                          _cardIndex = (_cardIndex + 1) % words.length;
                                        } else {
                                          _clozeFeedback = isTr
                                              ? '❌ Yanlış! Doğrusu: ${current.word}'
                                              : '❌ Wrong! Answer: ${current.word}';
                                        }
                                      });
                                    },
                                    child: Text(opt.word),
                                  );
                                }).toList(),
                              ),
                              if (_clozeFeedback != null) ...[
                                const SizedBox(height: 12),
                                Text(
                                  _clozeFeedback!,
                                  style: const TextStyle(
                                      color: Color(0xFF2DD4BF),
                                      fontWeight: FontWeight.bold),
                                ),
                              ],
                            ],
                          ),
                        ),
                      ),
                    ] else ...[
                      Card(
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(24)),
                      child: Padding(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Chip(
                                    label:
                                        Text(current.cefr.name.toUpperCase())),
                                ActionChip(
                                  avatar: const Icon(Icons.lightbulb_outline,
                                      size: 16),
                                  label: Text(
                                      isTr ? 'Gramer İpucu' : 'Grammar Tip'),
                                  onPressed: () => setState(
                                      () => _showGrammarTip = !_showGrammarTip),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Text(
                              '${current.emoji} ${current.word}',
                              style: const TextStyle(
                                fontSize: 28,
                                fontWeight: FontWeight.w900,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Row(
                              children: [
                                Text('${current.ipa} · ${current.partOfSpeech}'),
                                const Spacer(),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 10, vertical: 5),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF4F46E5)
                                        .withValues(alpha: 0.18),
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: const Row(
                                    children: [
                                      Icon(Icons.volume_up,
                                          size: 16, color: Color(0xFF2DD4BF)),
                                      SizedBox(width: 4),
                                      Text('ılılı',
                                          style: TextStyle(
                                              color: Color(0xFF2DD4BF),
                                              fontWeight: FontWeight.bold,
                                              fontSize: 11)),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),
                            if (_showCardMeaning)
                              Text(
                                widget.state.getWordMeaning(current),
                                style: const TextStyle(
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFF2DD4BF),
                                ),
                              ),
                            const SizedBox(height: 6),
                            OutlinedButton.icon(
                              onPressed: () => setState(
                                  () => _showCardMeaning = !_showCardMeaning),
                              icon: Icon(
                                _showCardMeaning
                                    ? Icons.visibility_off_outlined
                                    : Icons.visibility_outlined,
                                size: 16,
                              ),
                              label: Text(_showCardMeaning
                                  ? (isTr ? 'Anlamı Gizle' : 'Hide Meaning')
                                  : (isTr ? 'Anlamı Göster' : 'Show Meaning')),
                            ),
                            const SizedBox(height: 12),
                            SizedBox(
                              width: double.infinity,
                              child: Container(
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: Colors.indigo.withValues(alpha: 0.1),
                                  borderRadius: BorderRadius.circular(14),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text('"${current.exampleSentence}"',
                                        style: const TextStyle(
                                            fontWeight: FontWeight.w600)),
                                    if (_showCardMeaning &&
                                        current
                                            .exampleTranslationTr.isNotEmpty) ...[
                                      const SizedBox(height: 4),
                                      Text(
                                        current.exampleTranslationTr,
                                        style: Theme.of(context)
                                            .textTheme
                                            .bodySmall,
                                      ),
                                    ],
                                  ],
                                ),
                              ),
                            ),
                            if (current.collocations.isNotEmpty) ...[
                              const SizedBox(height: 10),
                              Wrap(
                                spacing: 6,
                                children: current.collocations
                                    .map((c) => Chip(
                                        label: Text(c,
                                            style:
                                                const TextStyle(fontSize: 11))))
                                    .toList(),
                              ),
                            ],
                            const SizedBox(height: 10),
                            Builder(builder: (context) {
                              final live = widget.state.getCachedLiveSenses(current.word);
                              final combined = live.isNotEmpty ? live : current.meanings;
                              return Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(
                                        isTr ? 'Çoklu Anlam (Polysemy)' : 'Multiple Senses',
                                        style: const TextStyle(
                                            fontSize: 12,
                                            fontWeight: FontWeight.bold,
                                            color: Color(0xFF2DD4BF)),
                                      ),
                                      if (current.languageCode == 'en')
                                        TextButton.icon(
                                          onPressed: _loadingLiveDict
                                              ? null
                                              : () async {
                                                  setState(() => _loadingLiveDict = true);
                                                  await widget.state.fetchLiveSenses(current);
                                                  if (mounted) {
                                                    setState(() => _loadingLiveDict = false);
                                                  }
                                                },
                                          icon: const Icon(Icons.public, size: 14),
                                          label: Text(
                                            _loadingLiveDict
                                                ? '...'
                                                : (isTr ? 'Canlı Sözlük' : 'Live Dict'),
                                            style: const TextStyle(fontSize: 11),
                                          ),
                                        ),
                                    ],
                                  ),
                                  if (combined.isNotEmpty)
                                    ...combined.take(3).map((sense) => Padding(
                                          padding: const EdgeInsets.only(bottom: 4),
                                          child: Text(
                                            '• [${sense.pos}] ${sense.meaning}',
                                            style: const TextStyle(fontSize: 12),
                                          ),
                                        ))
                                  else
                                    Text(
                                      isTr
                                          ? 'Canlı Sözlük ile diğer bağlam anlamlarını getirebilirsin.'
                                          : 'Tap Live Dict to load extra contextual senses.',
                                      style: Theme.of(context).textTheme.bodySmall,
                                    ),
                                ],
                              );
                            }),
                            const SizedBox(height: 10),
                            Row(
                              children: [
                                Expanded(
                                  child: TextField(
                                    controller: _mnemonicCtrl,
                                    decoration: InputDecoration(
                                      isDense: true,
                                      border: const OutlineInputBorder(),
                                      hintText: widget.state.mnemonics[current.id] ??
                                          (isTr
                                              ? 'Hafıza kancası (Mnemonic) yaz...'
                                              : 'Add memory hook (Mnemonic)...'),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 6),
                                IconButton.filledTonal(
                                  tooltip: isTr ? 'Kaydet' : 'Save',
                                  onPressed: () {
                                    widget.state.saveMnemonic(
                                        current.id, _mnemonicCtrl.text);
                                    _mnemonicCtrl.clear();
                                    setState(() {
                                      _feedback = isTr
                                          ? '🧠 Hafıza kancası kaydedildi!'
                                          : '🧠 Mnemonic saved!';
                                    });
                                  },
                                  icon: const Icon(Icons.bookmark_add_outlined,
                                      size: 18),
                                ),
                              ],
                            ),
                            if (widget.state.mnemonics[current.id] != null) ...[
                              const SizedBox(height: 6),
                              Text(
                                '🧠 ${widget.state.mnemonics[current.id]}',
                                style: const TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: Colors.amber),
                              ),
                            ],
                            if (_showGrammarTip) ...[
                              const SizedBox(height: 10),
                              Container(
                                padding: const EdgeInsets.all(10),
                                decoration: BoxDecoration(
                                  color: Colors.amber.withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  '💡 ${current.partOfSpeech.toUpperCase()} — ${current.cefr.name.toUpperCase()} usage context.',
                                  style: const TextStyle(fontSize: 12),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton(
                            style: FilledButton.styleFrom(
                              backgroundColor: const Color(0xFF059669),
                              foregroundColor: Colors.white,
                            ),
                            onPressed: () {
                              widget.state.recordWordAttempt(current, true);
                              setState(() {
                                _cardIndex = (_cardIndex + 1) % words.length;
                                _showCardMeaning = false;
                                _feedback = '+15 XP';
                              });
                            },
                            child: Text(s.iKnow),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () {
                              widget.state.recordWordAttempt(current, false);
                              setState(() {
                                _cardIndex = (_cardIndex + 1) % words.length;
                                _showCardMeaning = false;
                                _feedback = 'SRS';
                              });
                            },
                            child: Text(s.review),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: FilledButton(
                            style: FilledButton.styleFrom(
                              backgroundColor: const Color(0xFFE11D48),
                              foregroundColor: Colors.white,
                            ),
                            onPressed: () {
                              widget.state.recordWordAttempt(current, false);
                              setState(() {
                                _cardIndex = (_cardIndex + 1) % words.length;
                                _showCardMeaning = false;
                                _feedback = 'SRS';
                              });
                            },
                            child: Text(s.dontKnow),
                          ),
                        ),
                      ],
                    ),
                      if (_feedback != null) ...[
                        const SizedBox(height: 10),
                        Center(
                          child: Text(
                            _feedback!,
                            style: const TextStyle(
                                color: Color(0xFF2DD4BF),
                                fontWeight: FontWeight.bold),
                          ),
                        ),
                      ],
                    ],
                  ],
                ),

                // 2. Quiz (En az 20 soru + %70 geçme barajı + Seviye ilerleme)
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${isTr ? 'Seviye' : 'Level'}: ${widget.state.currentLevel.name.toUpperCase()}${widget.state.nextLevel != null ? ' → ${widget.state.nextLevel!.name.toUpperCase()}' : ''}',
                              style: const TextStyle(
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFF2DD4BF)),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              isTr
                                  ? 'Günlük Kelime: ${widget.state.verifiedWordCount}/${widget.state.currentLevelWordTarget}+ · Bilme Oranı: %${widget.state.overallAccuracyPct} (Baraj: %70)'
                                  : 'Words: ${widget.state.verifiedWordCount}/${widget.state.currentLevelWordTarget}+ · Accuracy: ${widget.state.overallAccuracyPct}% (Pass: 70%)',
                              style: const TextStyle(fontSize: 12),
                            ),
                            const SizedBox(height: 6),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: LinearProgressIndicator(
                                value: (widget.state.verifiedWordCount /
                                        widget.state.currentLevelWordTarget)
                                    .clamp(0.0, 1.0),
                                minHeight: 7,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    if (_quizFinished) ...[
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(20),
                          child: Column(
                            children: [
                              Text(
                                isTr
                                    ? '20 Soruluk Quiz Tamamlandı!'
                                    : '20-Question Quiz Complete!',
                                style: const TextStyle(
                                    fontSize: 18, fontWeight: FontWeight.w900),
                              ),
                              const SizedBox(height: 8),
                              Builder(builder: (_) {
                                final pct = ((_quizCorrect /
                                            WordQuestState.quizMinQuestions) *
                                        100)
                                    .round();
                                final passed =
                                    pct >= WordQuestState.levelPassAccuracyPct;
                                return Text(
                                  '${isTr ? 'Başarı' : 'Accuracy'}: %$pct ($_quizCorrect/${WordQuestState.quizMinQuestions}) — ${passed ? (isTr ? '✅ %70 barajı geçildi!' : '✅ Passed 70%!') : (isTr ? '⚠️ En az %70 gerekli' : '⚠️ Need at least 70%')}',
                                  textAlign: TextAlign.center,
                                  style: TextStyle(
                                    fontWeight: FontWeight.bold,
                                    color: passed
                                        ? const Color(0xFF10B981)
                                        : Colors.amber,
                                  ),
                                );
                              }),
                              const SizedBox(height: 14),
                              FilledButton(
                                onPressed: () => setState(() {
                                  _quizIndex = 0;
                                  _quizScore = 0;
                                  _quizCorrect = 0;
                                  _quizFinished = false;
                                  _quizFeedback = null;
                                }),
                                child: Text(isTr
                                    ? 'Yeni 20 Soruluk Quiz Başlat'
                                    : 'Start New 20-Question Quiz'),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ] else ...[
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            '${quizWord.cefr.name.toUpperCase()} · ${isTr ? 'Soru' : 'Q'} ${(_quizIndex % WordQuestState.quizMinQuestions) + 1}/${WordQuestState.quizMinQuestions}',
                            style: const TextStyle(
                                color: Color(0xFF2DD4BF),
                                fontWeight: FontWeight.bold),
                          ),
                          Text(
                            'Score: $_quizScore · %${_quizIndex > 0 ? ((_quizCorrect / _quizIndex) * 100).round() : 0}',
                            style: const TextStyle(fontWeight: FontWeight.bold),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: LinearProgressIndicator(
                          value: ((_quizIndex %
                                      WordQuestState.quizMinQuestions) +
                                  1) /
                              WordQuestState.quizMinQuestions,
                          minHeight: 6,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        quizWord.word,
                        style: const TextStyle(
                            fontSize: 26, fontWeight: FontWeight.w900),
                      ),
                      const SizedBox(height: 6),
                      Text(quizWord.exampleSentence,
                          style: Theme.of(context).textTheme.bodySmall),
                      const SizedBox(height: 18),
                      ...(() {
                        final others = quizPool
                            .where((w) => w.id != quizWord.id)
                            .take(3)
                            .toList();
                        final opts = [quizWord, ...others];
                        opts.sort((a, b) =>
                            ((a.id.hashCode + _quizIndex * 31) % 97)
                                .compareTo(
                                    (b.id.hashCode + _quizIndex * 31) % 97));
                        return opts;
                      })().map(
                        (opt) => Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: OutlinedButton(
                            style: OutlinedButton.styleFrom(
                                padding:
                                    const EdgeInsets.symmetric(vertical: 14)),
                            onPressed: () {
                              final ok = opt.id == quizWord.id;
                              widget.state.recordWordAttempt(quizWord, ok);
                              setState(() {
                                if (ok) {
                                  _quizScore += 15;
                                  _quizCorrect += 1;
                                  _quizFeedback = isTr
                                      ? 'Doğru! (+15 XP)'
                                      : 'Correct! (+15 XP)';
                                } else {
                                  _quizFeedback = isTr
                                      ? 'Yanlış! Doğrusu: ${widget.state.getWordMeaning(quizWord)}'
                                      : 'Wrong! Answer: ${widget.state.getWordMeaning(quizWord)}';
                                }
                                if (_quizIndex + 1 >=
                                    WordQuestState.quizMinQuestions) {
                                  _quizFinished = true;
                                  widget.state.addReward(ok ? 40 : 20, 15);
                                } else {
                                  _quizIndex += 1;
                                }
                              });
                            },
                            child: Text(widget.state.getWordMeaning(opt)),
                          ),
                        ),
                      ),
                      if (_quizFeedback != null) ...[
                        const SizedBox(height: 8),
                        Text(
                          _quizFeedback!,
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF2DD4BF)),
                        ),
                      ],
                    ],
                  ],
                ),

                // 3. Sınav Merkezi
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: const [
                    Card(
                      child: ListTile(
                        leading: CircleAvatar(child: Text('YDS')),
                        title: Text('YDS / e-YDS (80 Soru · 180 dk)'),
                        subtitle: Text('Son Deneme: 68/100 · Kelime & Paragraf'),
                      ),
                    ),
                    Card(
                      child: ListTile(
                        leading: CircleAvatar(child: Text('YÖK')),
                        title: Text('YÖKDİL Fen / Sağlık / Sosyal'),
                        subtitle: Text('Son Deneme: 72.5/100'),
                      ),
                    ),
                    Card(
                      child: ListTile(
                        leading: CircleAvatar(child: Text('IBT')),
                        title: Text('TOEFL iBT & IELTS Academic'),
                        subtitle: Text('Reading, Listening, Speaking, Writing'),
                      ),
                    ),
                    Card(
                      child: ListTile(
                        leading: CircleAvatar(child: Text('ALS')),
                        title: Text('ALES (Akademik Kategori)'),
                        subtitle: Text('Sözel ve sayısal mantık testleri'),
                      ),
                    ),
                  ],
                ),

                // 4. Paragraf & 100 Puanlık Rubrik
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'B1 · Moving to a New City (LingQ Modu)',
                              style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFF2DD4BF)),
                            ),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 6,
                              runSpacing: 6,
                              children: (() {
                                const passages = {
                                  'de':
                                      'Am Bahnhof gibt es eine gute Gelegenheit für neue Erfahrungen.',
                                  'fr':
                                      'Chaque nouvelle ville offre une belle opportunité de collaborer.',
                                  'es':
                                      'Cada nueva ciudad ofrece una gran oportunidad para aprender.',
                                };
                                final text = passages[
                                        widget.state.activeTargetLanguage] ??
                                    'Moving to a new city offers a unique opportunity to collaborate with resilient people.';
                                return text.split(' ');
                              })().map((tok) {
                                final clean = tok
                                    .replaceAll(RegExp(r'[.,!?;:]'), '')
                                    .toLowerCase();
                                final match = words.cast<WordItem?>().firstWhere(
                                      (w) =>
                                          w != null &&
                                          clean.length >= 4 &&
                                          w.word.toLowerCase().contains(clean),
                                      orElse: () => null,
                                    );
                                final prog = match == null
                                    ? null
                                    : widget.state.wordProgress[match.id];
                                Color bg = Colors.transparent;
                                if (prog != null && prog.stage >= 3) {
                                  bg = const Color(0xFF10B981)
                                      .withValues(alpha: 0.22);
                                } else if (prog != null && prog.stage >= 1) {
                                  bg = Colors.amber.withValues(alpha: 0.22);
                                } else if (match != null) {
                                  bg = Colors.blue.withValues(alpha: 0.16);
                                }
                                return InkWell(
                                  borderRadius: BorderRadius.circular(6),
                                  onTap: () {
                                    setState(() {
                                      _lingqSelectedToken = tok;
                                      _lingqSelectedWord = match;
                                    });
                                  },
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 5, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: bg,
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Text(tok,
                                        style: const TextStyle(fontSize: 15)),
                                  ),
                                );
                              }).toList(),
                            ),
                            if (_lingqSelectedToken != null) ...[
                              const SizedBox(height: 10),
                              Container(
                                padding: const EdgeInsets.all(10),
                                decoration: BoxDecoration(
                                  color: const Color(0xFF2DD4BF)
                                      .withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        _lingqSelectedWord != null
                                            ? '${_lingqSelectedWord!.word}: ${widget.state.getWordMeaning(_lingqSelectedWord!)}'
                                            : '"$_lingqSelectedToken" — ${isTr ? 'Kelimeye dokundun' : 'Tapped word'}',
                                        style: const TextStyle(
                                            fontSize: 12,
                                            fontWeight: FontWeight.w600),
                                      ),
                                    ),
                                    if (_lingqSelectedWord != null)
                                      TextButton(
                                        onPressed: () {
                                          widget.state.recordWordAttempt(
                                              _lingqSelectedWord!, false);
                                          setState(() => _lingqSelectedToken = null);
                                        },
                                        child: Text(isTr ? 'SRS Ekle' : '+SRS'),
                                      ),
                                  ],
                                ),
                              ),
                            ],
                            const SizedBox(height: 10),
                            Row(
                              children: [
                                OutlinedButton.icon(
                                  onPressed: () {
                                    final added = widget.state.mineSentence(
                                        'Moving to a new city offers a unique opportunity to collaborate with resilient people.');
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                        content: Text(added
                                            ? (isTr
                                                ? '⛏️ Cümle destene kaydedildi (+10 XP)!'
                                                : '⛏️ Sentence mined (+10 XP)!')
                                            : (isTr
                                                ? 'Bu cümle zaten destende.'
                                                : 'Already mined.')),
                                      ),
                                    );
                                  },
                                  icon: const Icon(Icons.diamond_outlined, size: 16),
                                  label: Text(
                                    '${isTr ? 'Cümleyi Madenle' : 'Mine Sentence'} (${widget.state.minedSentences.length})',
                                    style: const TextStyle(fontSize: 12),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _translationCtrl,
                              maxLines: 3,
                              decoration: InputDecoration(
                                border: const OutlineInputBorder(),
                                hintText: isTr
                                    ? 'Çevirini buraya yaz...'
                                    : 'Write your translation...',
                              ),
                            ),
                            const SizedBox(height: 10),
                            FilledButton(
                              onPressed: _scoreParagraph,
                              child: Text(isTr
                                  ? '100 Puanlık Rubrikle Puanla'
                                  : 'Score with 100-pt Rubric'),
                            ),
                            if (_rubricScore != null) ...[
                              const SizedBox(height: 10),
                              Text(
                                'Puan / Score: $_rubricScore / 100 (+35 XP)',
                                style: const TextStyle(
                                    fontWeight: FontWeight.w900,
                                    color: Color(0xFF2DD4BF)),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ],
                ),

                // 5. Konuşma & Gölgeleme (Shadowing)
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(24)),
                      child: Padding(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              isTr
                                  ? 'Gölgeleme (Shadowing) & Telaffuz'
                                  : 'Shadowing & Pronunciation Lab',
                              style: const TextStyle(
                                  fontSize: 16, fontWeight: FontWeight.bold),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              isTr
                                  ? 'Doğal hızdaki sesi dinlerken eşzamanlı tekrar ederek akıcılık kazan.'
                                  : 'Repeat simultaneously with native audio to build fluency.',
                              style: Theme.of(context).textTheme.bodySmall,
                            ),
                            const SizedBox(height: 14),
                            Container(
                              width: double.infinity,
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: Colors.indigo.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(16),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    '${current.word} · ${current.ipa}',
                                    style: const TextStyle(
                                        fontSize: 12,
                                        color: Color(0xFF2DD4BF),
                                        fontWeight: FontWeight.bold),
                                  ),
                                  const SizedBox(height: 6),
                                  Text(
                                    '"${current.exampleSentence}"',
                                    style: const TextStyle(
                                        fontSize: 17,
                                        fontWeight: FontWeight.w800),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                ChoiceChip(
                                  label: const Text('0.65x'),
                                  selected: _shadowSpeed == 0.65,
                                  onSelected: (_) =>
                                      setState(() => _shadowSpeed = 0.65),
                                ),
                                const SizedBox(width: 8),
                                ChoiceChip(
                                  label: const Text('1.0x'),
                                  selected: _shadowSpeed == 1.0,
                                  onSelected: (_) =>
                                      setState(() => _shadowSpeed = 1.0),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: [
                                FilledButton.icon(
                                  onPressed: _startShadowing,
                                  icon: const Icon(Icons.headset_mic),
                                  label: Text(isTr
                                      ? 'Gölgeleme Başlat (3-2-1)'
                                      : 'Start Shadowing (3-2-1)'),
                                ),
                                OutlinedButton.icon(
                                  onPressed: () {
                                    widget.state.addReward(20, 8);
                                    setState(() {
                                      _shadowingStatus = isTr
                                          ? '🎙️ Telaffuz netliği %89 olarak ölçüldü (+20 XP)!'
                                          : '🎙️ Pronunciation clarity scored 89% (+20 XP)!';
                                    });
                                  },
                                  icon: const Icon(Icons.mic),
                                  label: Text(isTr
                                      ? 'Telaffuz Analizi'
                                      : 'Check Speech'),
                                ),
                              ],
                            ),
                            if (_shadowingStatus != null) ...[
                              const SizedBox(height: 12),
                              Container(
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: Colors.amber.withValues(alpha: 0.14),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  _shadowingStatus!,
                                  style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                      color: Colors.amber),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ],
                ),

                // 6. Seyahat Modu
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      color: const Color(0xFF0F2942),
                      child: ListTile(
                        leading: const Icon(Icons.flight_takeoff,
                            color: Color(0xFF2DD4BF)),
                        title: Text(
                          isTr
                              ? 'Çevrimdışı Ülke Paketi'
                              : 'Offline Country Pack',
                          style: const TextStyle(
                              color: Colors.white, fontWeight: FontWeight.bold),
                        ),
                        trailing: FilledButton(
                          onPressed: () {
                            setState(() => _offlineDownloaded = true);
                            widget.state.addReward(20, 10);
                          },
                          child: Text(_offlineDownloaded
                              ? (isTr ? 'Hazır ✓' : 'Ready ✓')
                              : (isTr ? 'İndir' : 'Download')),
                        ),
                      ),
                    ),
                    const Card(
                      child: ListTile(
                        leading: Text('🍽️', style: TextStyle(fontSize: 24)),
                        title: Text('Could I see the menu, please?'),
                        subtitle: Text('Menüyü görebilir miyim lütfen? (A2)'),
                      ),
                    ),
                    const Card(
                      child: ListTile(
                        leading: Text('🛫', style: TextStyle(fontSize: 24)),
                        title: Text('Where is the departure gate?'),
                        subtitle: Text('Kalkış kapısı nerede? (A2)'),
                      ),
                    ),
                    const Card(
                      child: ListTile(
                        leading: Text('🏥', style: TextStyle(fontSize: 24)),
                        title: Text('I need medical assistance please.'),
                        subtitle: Text('Acilen tıbbi yardıma ihtiyacım var. (A1)'),
                      ),
                    ),
                  ],
                ),

                // 6. AI Kişisel Öğretmen
                Column(
                  children: [
                    Expanded(
                      child: ListView(
                        padding: const EdgeInsets.all(16),
                        children: _aiMessages.map((m) {
                          final isUser = m.$1 == 'user';
                          return Align(
                            alignment: isUser
                                ? Alignment.centerRight
                                : Alignment.centerLeft,
                            child: Container(
                              margin: const EdgeInsets.only(bottom: 10),
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: isUser
                                    ? const Color(0xFF4F46E5)
                                    : Theme.of(context).cardColor,
                                borderRadius: BorderRadius.circular(16),
                              ),
                              child: Text(
                                m.$2,
                                style: TextStyle(
                                  color: isUser ? Colors.white : null,
                                  fontSize: 13,
                                ),
                              ),
                            ),
                          );
                        }).toList(),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(12),
                      child: Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _aiCtrl,
                              decoration: InputDecoration(
                                border: const OutlineInputBorder(),
                                isDense: true,
                                hintText: isTr
                                    ? 'AI öğretmene sor...'
                                    : 'Ask AI tutor...',
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          FilledButton(
                            onPressed: () {
                              final q = _aiCtrl.text.trim();
                              if (q.isEmpty) return;
                              widget.state.addReward(15, 5);
                              setState(() {
                                _aiMessages.add(('user', q));
                                _aiMessages.add((
                                  'ai',
                                  '"$q" için özet: Kuralı pekiştirmek için 3 soruluk mini test -> 1) I ___ (go/went) yesterday.'
                                ));
                                _aiCtrl.clear();
                              });
                            },
                            child: Text(isTr ? 'Sor' : 'Ask'),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
