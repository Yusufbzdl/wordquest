import 'package:flutter/material.dart';
import '../data/sample_data.dart';
import '../l10n/app_strings.dart';
import '../models/wordquest_models.dart';
import '../services/wordquest_state.dart';

const List<String> _aiChainWords = [
  'APPLE', 'EAGLE', 'ENERGY', 'YELLOW', 'WINDOW', 'WATER', 'RESILIENT',
  'TRAVEL', 'LANGUAGE', 'EARTH', 'HOPE', 'ELEPHANT', 'TABLE', 'OCEAN',
  'NATURE', 'EXAM', 'MUSIC', 'CLOUD', 'DREAM', 'MARKET', 'TIME',
];

List<T> _seededShuffle<T>(List<T> items, int seed) {
  final list = List<T>.from(items);
  var s = seed + 7;
  for (var i = list.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    final j = s % (i + 1);
    final tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

class _HangmanPainter extends CustomPainter {
  final int wrongCount;
  const _HangmanPainter(this.wrongCount);

  @override
  void paint(Canvas canvas, Size size) {
    final gallows = Paint()
      ..color = const Color(0xFF2DD4BF)
      ..strokeWidth = 3.5
      ..style = PaintingStyle.stroke;

    final body = Paint()
      ..color = const Color(0xFFFB7185)
      ..strokeWidth = 3.5
      ..style = PaintingStyle.stroke;

    canvas.drawLine(Offset(15, size.height - 10), Offset(85, size.height - 10), gallows);
    canvas.drawLine(Offset(35, size.height - 10), const Offset(35, 12), gallows);
    canvas.drawLine(const Offset(35, 12), const Offset(80, 12), gallows);
    canvas.drawLine(const Offset(80, 12), const Offset(80, 26), gallows);

    if (wrongCount >= 1) canvas.drawCircle(const Offset(80, 36), 10, body);
    if (wrongCount >= 2) canvas.drawLine(const Offset(80, 46), const Offset(80, 76), body);
    if (wrongCount >= 3) canvas.drawLine(const Offset(80, 54), const Offset(65, 66), body);
    if (wrongCount >= 4) canvas.drawLine(const Offset(80, 54), const Offset(95, 66), body);
    if (wrongCount >= 5) canvas.drawLine(const Offset(80, 76), const Offset(68, 94), body);
    if (wrongCount >= 6) canvas.drawLine(const Offset(80, 76), const Offset(92, 94), body);
  }

  @override
  bool shouldRepaint(covariant _HangmanPainter oldDelegate) =>
      oldDelegate.wrongCount != wrongCount;
}

class GamesScreen extends StatefulWidget {
  final WordQuestState state;

  const GamesScreen({super.key, required this.state});

  @override
  State<GamesScreen> createState() => _GamesScreenState();
}

class _GamesScreenState extends State<GamesScreen> {
  String _mode = 'hangman';
  int _wordIdx = 0;
  int _roundSeed = 1;
  CEFRLevel? _selectedLevel;
  final Set<String> _guessed = {};
  bool _hintUsed = false;

  // Builder
  final List<int> _pickedIndices = [];
  final List<int> _pickedSentenceIndices = [];

  // Memory Flip
  final List<int> _flippedIndices = [];
  final Set<String> _matchedPairIds = {};
  bool _memoryLocked = false;

  // Word Chain
  final List<(String, bool)> _chain = [('OPPORTUNITY', false)]; // (word, isUser)
  final TextEditingController _chainCtrl = TextEditingController();
  String? _gameMsg;

  @override
  void dispose() {
    _chainCtrl.dispose();
    super.dispose();
  }

  List<WordItem> get _filteredWords {
    final base = widget.state.translatedWords;
    if (_selectedLevel == null) return base;
    final byLevel = base.where((w) => w.cefr == _selectedLevel).toList();
    if (byLevel.isNotEmpty) return byLevel;
    final anyLang =
        mobileWordBank.where((w) => w.cefr == _selectedLevel).toList();
    return anyLang.isNotEmpty ? anyLang : base;
  }

  @override
  Widget build(BuildContext context) {
    final s = AppStrings.of(widget.state.appLanguage);
    final isTr = widget.state.appLanguage == 'tr';
    final words = _filteredWords;
    final current = words[_wordIdx % words.length];
    final rawFirst = current.word.split(' ').first.trim();
    final lettersOnly =
        rawFirst.replaceAll(RegExp(r'[^\p{L}]', unicode: true), '');
    final target =
        (lettersOnly.isNotEmpty ? lettersOnly : rawFirst).toUpperCase();

    final wrongCount = _guessed.where((l) => !target.contains(l)).length;
    final won = target.isNotEmpty &&
        target.split('').every((l) => _guessed.contains(l));
    final lost = wrongCount >= 6;

    final keyboardLetters = <String>{
      ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
      ...target.split('').where((c) => c.trim().isNotEmpty),
    }.toList();

    final scrambled = _seededShuffle(target.split(''), _wordIdx + _roundSeed);

    final matchWords = words.take(4).toList();
    final memoryDeck = _seededShuffle([
      ...matchWords.map((w) => {'id': w.id, 'label': w.word}),
      ...matchWords.map(
          (w) => {'id': w.id, 'label': widget.state.getWordMeaning(w)}),
    ], _roundSeed);

    final reflexOptions = _seededShuffle(words.take(4).toList(), _wordIdx + _roundSeed);
    final meaningOptions = _seededShuffle(words.take(4).toList(), _wordIdx + _roundSeed + 3);
    final sentence = current.exampleSentence.replaceAll(RegExp(r'[.!?]+$'), '').trim();
    final sentenceTokens = _seededShuffle(
      sentence.split(RegExp(r'\s+')).where((word) => word.isNotEmpty).toList(),
      _wordIdx + _roundSeed + 7,
    );

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
      children: [
        Text(
          s.gamesTitle,
          style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900),
        ),
        const SizedBox(height: 10),

        // CEFR Level & Mode Selector Card
        Card(
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  isTr ? 'Soru Seviyesi (CEFR)' : 'Question Level (CEFR)',
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    ChoiceChip(
                      showCheckmark: false,
                      label: Text(isTr ? 'Tümü' : 'All'),
                      selected: _selectedLevel == null,
                      onSelected: (_) => setState(() {
                        _selectedLevel = null;
                        _wordIdx = 0;
                        _roundSeed++;
                        _guessed.clear();
                        _pickedIndices.clear();
                        _pickedSentenceIndices.clear();
                        _matchedPairIds.clear();
                        _flippedIndices.clear();
                        _hintUsed = false;
                      }),
                    ),
                    ...CEFRLevel.values.map(
                      (lvl) => ChoiceChip(
                        showCheckmark: false,
                        label: Text(lvl.code),
                        selected: _selectedLevel == lvl,
                        onSelected: (_) => setState(() {
                          _selectedLevel = lvl;
                          _wordIdx = 0;
                          _roundSeed++;
                          _guessed.clear();
                          _pickedIndices.clear();
                          _pickedSentenceIndices.clear();
                          _matchedPairIds.clear();
                          _flippedIndices.clear();
                          _hintUsed = false;
                        }),
                      ),
                    ),
                  ],
                ),
                const Divider(height: 18),
                Text(
                  isTr ? 'Oyun Türü' : 'Game Mode',
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    ('hangman', isTr ? '🪢 Adam Asmaca' : '🪢 Hangman'),
                    ('memory', isTr ? '🔗 Hafıza' : '🔗 Memory'),
                    ('builder', isTr ? '🧩 Oluştur' : '🧩 Builder'),
                    ('reflex', isTr ? '⚡ Hızlı Çeviri' : '⚡ Speed'),
                    ('chain', isTr ? '⛓️ Zincir' : '⛓️ Chain'),
                    ('meaning', isTr ? '🔤 Anlam Seç' : '🔤 Meaning'),
                    ('sentence', isTr ? '📝 Cümle Kur' : '📝 Sentence'),
                  ].map((item) {
                    return ChoiceChip(
                      showCheckmark: false,
                      label: Text(item.$2),
                      selected: _mode == item.$1,
                      onSelected: (_) => setState(() {
                        _mode = item.$1;
                        _gameMsg = null;
                        _pickedSentenceIndices.clear();
                        _matchedPairIds.clear();
                        _flippedIndices.clear();
                      }),
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 14),

        // 1. Hangman
        if (_mode == 'hangman')
          Card(
            shape:
                RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  SizedBox(
                    width: 110,
                    height: 110,
                    child: CustomPaint(painter: _HangmanPainter(wrongCount)),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '${current.cefr.code} · ${widget.state.getWordMeaning(current)} · ${6 - wrongCount} ❤️',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    target
                        .split('')
                        .map((l) => (_guessed.contains(l) || lost) ? l : '_')
                        .join(' '),
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w900,
                      letterSpacing: 4,
                    ),
                  ),
                  TextButton.icon(
                    onPressed: (_hintUsed || won || lost)
                        ? null
                        : () {
                            final hidden = target
                                .split('')
                                .where((l) => !_guessed.contains(l))
                                .toList();
                            if (hidden.isNotEmpty) {
                              setState(() {
                                _guessed.add(hidden.first);
                                _hintUsed = true;
                              });
                            }
                          },
                    icon: const Icon(Icons.lightbulb_outline, size: 16),
                    label: Text(isTr ? 'Harf İpucu' : 'Letter Hint'),
                  ),
                  Wrap(
                    spacing: 5,
                    runSpacing: 5,
                    alignment: WrapAlignment.center,
                    children: keyboardLetters.map((l) {
                      final used = _guessed.contains(l);
                      return SizedBox(
                        width: 32,
                        height: 32,
                        child: OutlinedButton(
                          style: OutlinedButton.styleFrom(
                            padding: EdgeInsets.zero,
                            backgroundColor: used
                                ? (target.contains(l)
                                    ? Colors.green.withValues(alpha: 0.25)
                                    : Colors.red.withValues(alpha: 0.25))
                                : null,
                          ),
                          onPressed: (used || won || lost)
                              ? null
                              : () => setState(() => _guessed.add(l)),
                          child: Text(l, style: const TextStyle(fontSize: 11)),
                        ),
                      );
                    }).toList(),
                  ),
                  if (won || lost) ...[
                    const SizedBox(height: 12),
                    FilledButton(
                      onPressed: () {
                        widget.state.recordWordAttempt(current, won);
                        if (won) widget.state.addReward(25, 10);
                        setState(() {
                          _guessed.clear();
                          _hintUsed = false;
                          _wordIdx = (_wordIdx + 1) % words.length;
                        });
                      },
                      child: Text(won
                          ? (isTr ? '+25 XP · Sonraki' : '+25 XP · Next')
                          : (isTr ? 'Sonraki Kelime' : 'Try Next')),
                    ),
                  ],
                ],
              ),
            ),
          ),

        // 2. Memory Flip (Shuffled + New Round)
        if (_mode == 'memory')
          Column(
            children: [
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  childAspectRatio: 1.8,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                ),
                itemCount: memoryDeck.length,
                itemBuilder: (context, idx) {
                  final card = memoryDeck[idx];
                  final pairId = card['id']!;
                  final matched = _matchedPairIds.contains(pairId);
                  final flipped = _flippedIndices.contains(idx) || matched;
                  return InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () {
                      if (_memoryLocked || flipped) return;
                      setState(() => _flippedIndices.add(idx));
                      if (_flippedIndices.length == 2) {
                        _memoryLocked = true;
                        final first = memoryDeck[_flippedIndices[0]]['id'];
                        final second = memoryDeck[_flippedIndices[1]]['id'];
                        if (first == second) {
                          widget.state.addReward(20, 8);
                          setState(() {
                            _matchedPairIds.add(first!);
                            _flippedIndices.clear();
                            _memoryLocked = false;
                          });
                        } else {
                          Future.delayed(const Duration(milliseconds: 650), () {
                            if (!mounted) return;
                            setState(() {
                              _flippedIndices.clear();
                              _memoryLocked = false;
                            });
                          });
                        }
                      }
                    },
                    child: Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(16),
                        color: matched
                            ? Colors.green.withValues(alpha: 0.2)
                            : flipped
                                ? Colors.indigo.withValues(alpha: 0.25)
                                : Theme.of(context).cardColor,
                        border: Border.all(
                          color: matched
                              ? Colors.green
                              : Colors.grey.withValues(alpha: 0.3),
                        ),
                      ),
                      child: Center(
                        child: Text(
                          flipped ? card['label']! : '❓',
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 13),
                        ),
                      ),
                    ),
                  );
                },
              ),
              if (_matchedPairIds.length == matchWords.length) ...[
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: () => setState(() {
                    _matchedPairIds.clear();
                    _flippedIndices.clear();
                    _roundSeed++;
                  }),
                  child: Text(isTr ? 'Yeni Tur Başlat' : 'New Round'),
                ),
              ],
            ],
          ),

        // 3. Word Builder (Shuffled + Tap-to-Remove)
        if (_mode == 'builder')
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  Text(
                    widget.state.getWordMeaning(current),
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: _pickedIndices
                        .map(
                          (idx) => ActionChip(
                            backgroundColor: const Color(0xFF4F46E5),
                            label: Text(scrambled[idx],
                                style: const TextStyle(color: Colors.white)),
                            onPressed: () =>
                                setState(() => _pickedIndices.remove(idx)),
                          ),
                        )
                        .toList(),
                  ),
                  const SizedBox(height: 14),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: List.generate(scrambled.length, (i) {
                      final used = _pickedIndices.contains(i);
                      return ActionChip(
                        label: Text(scrambled[i]),
                        onPressed: used
                            ? null
                            : () => setState(() => _pickedIndices.add(i)),
                      );
                    }),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      OutlinedButton(
                        onPressed: () => setState(() => _pickedIndices.clear()),
                        child: Text(isTr ? 'Temizle' : 'Clear'),
                      ),
                      const SizedBox(width: 10),
                      FilledButton(
                        onPressed: () {
                          final built =
                              _pickedIndices.map((i) => scrambled[i]).join();
                          if (built == target) {
                            widget.state.recordWordAttempt(current, true);
                            widget.state.addReward(30, 10);
                            setState(() {
                              _pickedIndices.clear();
                              _wordIdx = (_wordIdx + 1) % words.length;
                              _roundSeed++;
                              _gameMsg = '+30 XP!';
                            });
                          } else {
                            setState(() => _gameMsg = 'Try again!');
                          }
                        },
                        child: Text(isTr ? 'Doğrula' : 'Check'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

        // 6. Meaning Match
        if (_mode == 'meaning')
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    '${current.emoji} ${current.word}',
                    textAlign: TextAlign.center,
                    style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900),
                  ),
                  const SizedBox(height: 14),
                  ...meaningOptions.map(
                    (opt) => Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: OutlinedButton(
                        onPressed: () {
                          final correct = opt.id == current.id;
                          widget.state.recordWordAttempt(current, correct);
                          setState(() {
                            if (correct) {
                              widget.state.addReward(20, 8);
                              _wordIdx = (_wordIdx + 1) % words.length;
                              _roundSeed++;
                              _gameMsg = '+20 XP!';
                            } else {
                              _gameMsg = isTr
                                  ? 'Yanlış seçenek, tekrar dene!'
                                  : 'Wrong option, try again!';
                            }
                          });
                        },
                        child: Text(widget.state.getWordMeaning(opt)),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),

        // 7. Sentence Builder
        if (_mode == 'sentence')
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    isTr
                        ? 'Anlamlı cümleyi kelimelerle oluştur'
                        : 'Build the meaningful sentence',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: _pickedSentenceIndices.map((index) {
                      return ActionChip(
                        backgroundColor: const Color(0xFF4F46E5),
                        label: Text(
                          sentenceTokens[index],
                          style: const TextStyle(color: Colors.white),
                        ),
                        onPressed: () => setState(
                          () => _pickedSentenceIndices.remove(index),
                        ),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: List.generate(sentenceTokens.length, (index) {
                      final used = _pickedSentenceIndices.contains(index);
                      return ActionChip(
                        label: Text(sentenceTokens[index]),
                        onPressed: used
                            ? null
                            : () => setState(
                                  () => _pickedSentenceIndices.add(index),
                                ),
                      );
                    }),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      OutlinedButton(
                        onPressed: () =>
                            setState(() => _pickedSentenceIndices.clear()),
                        child: Text(isTr ? 'Temizle' : 'Clear'),
                      ),
                      const SizedBox(width: 10),
                      FilledButton(
                        onPressed: () {
                          final built = _pickedSentenceIndices
                              .map((index) => sentenceTokens[index])
                              .join(' ');
                          if (built.toLowerCase() == sentence.toLowerCase()) {
                            widget.state.recordWordAttempt(current, true);
                            widget.state.addReward(25, 10);
                            setState(() {
                              _pickedSentenceIndices.clear();
                              _wordIdx = (_wordIdx + 1) % words.length;
                              _roundSeed++;
                              _gameMsg = '+25 XP!';
                            });
                          } else {
                            setState(() => _gameMsg =
                                isTr ? 'Kelime sırası doğru değil.' : 'Incorrect word order.');
                          }
                        },
                        child: Text(isTr ? 'Doğrula' : 'Check'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

        // 4. Speed Reflex (Shuffled options)
        if (_mode == 'reflex')
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    '${current.emoji} ${current.word} (${current.cefr.code})',
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                        fontSize: 22, fontWeight: FontWeight.w900),
                  ),
                  const SizedBox(height: 14),
                  ...reflexOptions.map(
                    (opt) => Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: OutlinedButton(
                        onPressed: () {
                          widget.state.recordWordAttempt(
                              current, opt.id == current.id);
                          if (opt.id == current.id) {
                            widget.state.addReward(20, 8);
                            setState(() {
                              _wordIdx = (_wordIdx + 1) % words.length;
                              _roundSeed++;
                              _gameMsg = '+20 XP!';
                            });
                          } else {
                            setState(() => _gameMsg = 'Wrong!');
                          }
                        },
                        child: Text(widget.state.getWordMeaning(opt)),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),

        // 5. Word Chain (AI Duel)
        if (_mode == 'chain')
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: _chain
                        .map((item) => Chip(
                              label: Text('${item.$2 ? "🧑" : "🤖"} ${item.$1}'),
                            ))
                        .toList(),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    '${isTr ? 'Sonraki harf' : 'Next letter'}: ${_chain.last.$1[_chain.last.$1.length - 1]}',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _chainCtrl,
                          decoration: const InputDecoration(
                            border: OutlineInputBorder(),
                            isDense: true,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      FilledButton(
                        onPressed: () {
                          final val = _chainCtrl.text.trim().toUpperCase();
                          final req = _chain.last.$1[_chain.last.$1.length - 1];
                          if (val.length >= 2 &&
                              val.startsWith(req) &&
                              !_chain.any((e) => e.$1 == val)) {
                            final aiReq = val[val.length - 1];
                            final aiWord = _aiChainWords.firstWhere(
                              (w) =>
                                  w.startsWith(aiReq) &&
                                  w != val &&
                                  !_chain.any((e) => e.$1 == w),
                              orElse: () => '',
                            );
                            widget.state.addReward(20, 8);
                            setState(() {
                              _chain.add((val, true));
                              if (aiWord.isNotEmpty) {
                                _chain.add((aiWord, false));
                                _gameMsg = 'AI: $aiWord (+20 XP)';
                              } else {
                                _gameMsg = 'You beat the AI! (+20 XP)';
                              }
                              _chainCtrl.clear();
                            });
                          } else {
                            setState(() => _gameMsg = 'Must start with $req & not repeat!');
                          }
                        },
                        child: Text(isTr ? 'Gönder' : 'Go'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

        if (_gameMsg != null) ...[
          const SizedBox(height: 12),
          Center(
            child: Text(
              _gameMsg!,
              style: const TextStyle(
                  fontWeight: FontWeight.bold, color: Color(0xFF2DD4BF)),
            ),
          ),
        ],
      ],
    );
  }
}
