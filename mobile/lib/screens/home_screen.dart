import 'package:flutter/material.dart';
import '../data/sample_data.dart';
import '../l10n/app_strings.dart';
import '../services/wordquest_state.dart';

class HomeScreen extends StatefulWidget {
  final WordQuestState state;
  final VoidCallback onGoToLearn;
  final VoidCallback onGoToGames;

  const HomeScreen({
    super.key,
    required this.state,
    required this.onGoToLearn,
    required this.onGoToGames,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  bool _revealWordOfDay = false;
  int _selectedIslandIdx = 0;

  @override
  Widget build(BuildContext context) {
    final s = AppStrings.of(widget.state.appLanguage);
    final goalRatio =
        (widget.state.todayLearned / widget.state.dailyGoal).clamp(0.0, 1.0);
    final wordOfDay = widget.state.activeWords.first;
    final activeLangInfo = supportedLanguages.firstWhere(
      (l) => l.code == widget.state.activeTargetLanguage,
      orElse: () => supportedLanguages.first,
    );

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Greeting + Active Language Pill
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${s.hello}, Explorer! 👋',
                    style: Theme.of(context)
                        .textTheme
                        .titleLarge
                        ?.copyWith(fontWeight: FontWeight.w900),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    '${activeLangInfo.code.toUpperCase()} · ${widget.state.appLanguage == 'tr' ? activeLangInfo.nameTr : activeLangInfo.nameEn}',
                    style: const TextStyle(
                      color: Color(0xFF2DD4BF),
                      fontWeight: FontWeight.bold,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
              decoration: BoxDecoration(
                color: Theme.of(context).cardColor,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.grey.withValues(alpha: 0.25)),
              ),
              child: DropdownButton<String>(
                value: widget.state.appLanguage,
                underline: const SizedBox(),
                isDense: true,
                items: const [
                  DropdownMenuItem(value: 'tr', child: Text('🌐 TR')),
                  DropdownMenuItem(value: 'en', child: Text('🌐 EN')),
                  DropdownMenuItem(value: 'de', child: Text('🌐 DE')),
                ],
                onChanged: (v) {
                  if (v != null) widget.state.setAppLanguage(v);
                },
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),

        // Gradient Daily Goal Card
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(24),
            gradient: const LinearGradient(
              colors: [Color(0xFF4F46E5), Color(0xFF7C3AED), Color(0xFF2563EB)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            boxShadow: [
              BoxShadow(
                color: const Color(0xFF4F46E5).withValues(alpha: 0.35),
                blurRadius: 18,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '${s.dailyGoal}: ${widget.state.todayLearned}/${widget.state.dailyGoal}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                    ),
                  ),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.18),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      '%${(goalRatio * 100).round()}',
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: goalRatio,
                  minHeight: 10,
                  backgroundColor: Colors.white24,
                  valueColor: const AlwaysStoppedAnimation(Color(0xFF2DD4BF)),
                ),
              ),
              const SizedBox(height: 14),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    '+50 XP Bonus',
                    style: TextStyle(color: Colors.white70, fontSize: 12),
                  ),
                  FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: Colors.white,
                      foregroundColor: const Color(0xFF4338CA),
                    ),
                    onPressed: widget.onGoToLearn,
                    child: Text('${s.keepGoing} →'),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // Circular Progress + Quick Actions 2x2
        Card(
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                SizedBox(
                  width: 68,
                  height: 68,
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      CircularProgressIndicator(
                        value: widget.state.skillAvg / 100,
                        strokeWidth: 7,
                        backgroundColor: Colors.grey.withValues(alpha: 0.2),
                        valueColor:
                            const AlwaysStoppedAnimation(Color(0xFF2DD4BF)),
                      ),
                      Center(
                        child: Text(
                          '%${widget.state.skillAvg}',
                          style: const TextStyle(fontWeight: FontWeight.w800),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        s.yourProgress,
                        style: const TextStyle(
                            fontWeight: FontWeight.bold, fontSize: 15),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'XP: ${widget.state.totalXP} · 🪙 ${widget.state.totalCoins}',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                      Text(
                        'SRS: ${widget.state.verifiedWordCount} ${widget.state.appLanguage == 'tr' ? 'kelime' : 'words'}',
                        style: const TextStyle(
                            color: Color(0xFF2DD4BF),
                            fontSize: 12,
                            fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Continue Learning Horizontal Multi-Language Strip
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              s.continueLearning,
              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
            ),
            const Text('⇄', style: TextStyle(color: Colors.grey, fontSize: 14)),
          ],
        ),
        const SizedBox(height: 8),
        SizedBox(
          height: 86,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: supportedLanguages.take(5).map((lang) {
              final active = lang.code == widget.state.activeTargetLanguage;
              return Padding(
                padding: const EdgeInsets.only(right: 10),
                child: InkWell(
                  borderRadius: BorderRadius.circular(18),
                  onTap: () => widget.state.setTargetLanguage(lang.code),
                  child: Container(
                    width: 112,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      color: active
                          ? const Color(0xFF4F46E5).withValues(alpha: 0.2)
                          : Theme.of(context).cardColor,
                      border: Border.all(
                        color: active
                            ? const Color(0xFF6366F1)
                            : Colors.grey.withValues(alpha: 0.25),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          lang.code.toUpperCase(),
                          style: const TextStyle(
                              fontWeight: FontWeight.w900,
                              color: Color(0xFF2DD4BF),
                              fontSize: 12),
                        ),
                        Text(
                          widget.state.appLanguage == 'tr'
                              ? lang.nameTr
                              : lang.nameEn,
                          style: const TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 13),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),

        // Quick Access Buttons
        Row(
          children: [
            Expanded(
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 14)),
                onPressed: widget.onGoToLearn,
                icon: const Icon(Icons.menu_book),
                label: Text(s.cardsTab),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 14)),
                onPressed: widget.onGoToGames,
                icon: const Icon(Icons.videogame_asset),
                label: Text(s.navGames),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),

        // Word of the Day Card
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(22),
            gradient: const LinearGradient(
              colors: [Color(0xFF131D47), Color(0xFF2C1654)],
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    s.wordOfTheDay,
                    style: const TextStyle(
                      color: Color(0xFF2DD4BF),
                      fontWeight: FontWeight.bold,
                      fontSize: 12,
                    ),
                  ),
                  Text(
                    wordOfDay.cefr.name.toUpperCase(),
                    style: const TextStyle(color: Colors.white70, fontSize: 12),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                '${wordOfDay.emoji} ${wordOfDay.word}',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 22,
                  fontWeight: FontWeight.w900,
                ),
              ),
              Text(
                wordOfDay.ipa,
                style: const TextStyle(color: Colors.white60, fontSize: 12),
              ),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    _revealWordOfDay
                        ? wordOfDay.meaningFor(widget.state.appLanguage)
                        : '••••••••',
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  TextButton(
                    onPressed: () =>
                        setState(() => _revealWordOfDay = !_revealWordOfDay),
                    child: Text(
                      _revealWordOfDay ? s.hide : s.showMeaning,
                      style: const TextStyle(color: Color(0xFF2DD4BF)),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),

        // Interactive Language Growth Map
        Text(
          s.islandMap,
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
        ),
        const SizedBox(height: 10),
        SizedBox(
          height: 92,
          child: ListView.builder(
            scrollDirection: Axis.horizontal,
            itemCount: mobileIslands.length,
            itemBuilder: (context, idx) {
              final isl = mobileIslands[idx];
              final unlocked = widget.state.verifiedWordCount >= isl.requiredWords &&
                  widget.state.skillAvg >= isl.requiredSkillAvg;
              final selected = _selectedIslandIdx == idx;
              return Padding(
                padding: const EdgeInsets.only(right: 10),
                child: InkWell(
                  borderRadius: BorderRadius.circular(18),
                  onTap: () => setState(() => _selectedIslandIdx = idx),
                  child: Container(
                    width: 145,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      color: selected
                          ? const Color(0xFF4F46E5).withValues(alpha: 0.2)
                          : Theme.of(context).cardColor,
                      border: Border.all(
                        color: selected
                            ? const Color(0xFF6366F1)
                            : Colors.grey.withValues(alpha: 0.25),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Icon(
                          unlocked ? Icons.check_circle_outline : Icons.lock_outline,
                          size: 18,
                          color: unlocked ? const Color(0xFF2DD4BF) : Colors.grey,
                        ),
                        Text(
                          widget.state.appLanguage == 'tr'
                              ? isl.nameTr
                              : isl.nameEn,
                          style: const TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 12),
                          maxLines: 2,
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ),
        const SizedBox(height: 8),
        Card(
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            title: Text(
              widget.state.appLanguage == 'tr'
                  ? mobileIslands[_selectedIslandIdx].nameTr
                  : mobileIslands[_selectedIslandIdx].nameEn,
              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
            ),
            subtitle: Text(
              widget.state.appLanguage == 'tr'
                  ? mobileIslands[_selectedIslandIdx].subtitleTr
                  : mobileIslands[_selectedIslandIdx].subtitleEn,
              style: const TextStyle(fontSize: 12),
            ),
            trailing: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF4F46E5),
                foregroundColor: Colors.white,
              ),
              onPressed: widget.onGoToLearn,
              child: Text(widget.state.appLanguage == 'tr' ? 'Başla →' : 'Start →'),
            ),
          ),
        ),
      ],
    );
  }
}
