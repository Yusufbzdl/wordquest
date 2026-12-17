import 'package:flutter/material.dart';
import '../data/sample_data.dart';
import '../models/wordquest_models.dart';
import '../services/wordquest_state.dart';

class PlacementTestScreen extends StatefulWidget {
  final WordQuestState state;

  const PlacementTestScreen({super.key, required this.state});

  @override
  State<PlacementTestScreen> createState() => _PlacementTestScreenState();
}

class _PlacementTestScreenState extends State<PlacementTestScreen> {
  int _levelIdx = 0; // 0: A1 -> 5: C2
  int _stepInLevel = 0;
  int _highestKnownIdx = 0;
  int _knownCount = 0;
  final Set<String> _askedIds = {};

  CEFRLevel get _currentLevel => CEFRLevel.values[_levelIdx];

  WordItem get _currentWord {
    final all = widget.state.activeWords;
    final ofLevel = all
        .where((w) => w.cefr == _currentLevel && !_askedIds.contains(w.id))
        .toList();
    if (ofLevel.isNotEmpty) return ofLevel.first;
    final fallback = all.where((w) => !_askedIds.contains(w.id)).toList();
    return fallback.isNotEmpty ? fallback.first : all.first;
  }

  void _answer(String choice) {
    if (choice == 'skip') {
      final resultLevel = _knownCount == 0
          ? CEFRLevel.a1
          : CEFRLevel.values[_highestKnownIdx];
      widget.state.applyPlacementResult(resultLevel);
      Navigator.of(context).pop(resultLevel);
      return;
    }

    final w = _currentWord;
    setState(() {
      _askedIds.add(w.id);
      if (choice == 'known') {
        _knownCount++;
        if (_levelIdx > _highestKnownIdx) _highestKnownIdx = _levelIdx;
      }
      _stepInLevel++;
      final threshold = _levelIdx <= 1 ? 12 : 10;
      if (_stepInLevel >= threshold && _levelIdx < CEFRLevel.values.length - 1) {
        _levelIdx++;
        _stepInLevel = 0;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final isTr = widget.state.appLanguage == 'tr';
    final word = _currentWord;

    return Scaffold(
      appBar: AppBar(
        title: Text(isTr ? 'Seviye Belirleme Testi' : 'Placement Test'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: supportedLanguages.take(5).map((lang) {
                  final active =
                      lang.code == widget.state.activeTargetLanguage;
                  return Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: ChoiceChip(
                      showCheckmark: false,
                      label: Text(lang.code.toUpperCase()),
                      selected: active,
                      onSelected: (_) {
                        widget.state.setTargetLanguage(lang.code);
                        setState(() {
                          _levelIdx = 0;
                          _stepInLevel = 0;
                          _highestKnownIdx = 0;
                          _knownCount = 0;
                          _askedIds.clear();
                        });
                      },
                    ),
                  );
                }).toList(),
              ),
            ),
            const SizedBox(height: 14),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Chip(label: Text('${_currentLevel.code} (${_stepInLevel + 1}/${_levelIdx <= 1 ? 12 : 10})')),
                if (_levelIdx < CEFRLevel.values.length - 1)
                  TextButton(
                    onPressed: () => setState(() {
                      _levelIdx++;
                      _stepInLevel = 0;
                    }),
                    child: Text(isTr ? 'Sonraki Seviye →' : 'Next Level →'),
                  ),
              ],
            ),
            const SizedBox(height: 24),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(28),
                child: Column(
                  children: [
                    Text(word.cefr.code,
                        style: const TextStyle(
                            color: Color(0xFF2DD4BF),
                            fontWeight: FontWeight.bold)),
                    const SizedBox(height: 10),
                    Text(
                      word.word,
                      style: const TextStyle(
                          fontSize: 32, fontWeight: FontWeight.w900),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 8),
                    Text(
                      isTr
                          ? 'Bu kelimenin anlamını biliyor musun? (Atla diyene kadar seviye yükselir)'
                          : 'Do you know this word? (Level rises until you tap Skip)',
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(
                  child: FilledButton(
                    style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF059669),
                        foregroundColor: Colors.white),
                    onPressed: () => _answer('known'),
                    child: Text(isTr ? 'Biliyorum' : 'I Know'),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => _answer('unsure'),
                    child: Text(isTr ? 'Biraz' : 'A Little'),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: FilledButton(
                    style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFFE11D48),
                        foregroundColor: Colors.white),
                    onPressed: () => _answer('unknown'),
                    child: Text(isTr ? 'Bilmiyorum' : "Don't Know"),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            SizedBox(
              width: double.infinity,
              child: FilledButton.tonal(
                onPressed: () => _answer('skip'),
                child: Text(isTr ? 'Atla / Testi Bitir' : 'Skip / Finish Test'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
