import 'package:flutter/material.dart';
import '../data/sample_data.dart';
import '../l10n/app_strings.dart';
import '../models/wordquest_models.dart';
import '../services/wordquest_state.dart';
import 'placement_test_screen.dart';

class ProfileScreen extends StatefulWidget {
  final WordQuestState state;

  const ProfileScreen({super.key, required this.state});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  bool _widgetReveal = false;
  String _equippedAvatar = '🦉';
  final Set<String> _owned = {'🦉'};
  int _assignmentDone = 18;

  @override
  Widget build(BuildContext context) {
    final s = AppStrings.of(widget.state.appLanguage);
    final w = widget.state.activeWords.first;
    final isTr = widget.state.appLanguage == 'tr';

    final skills = [
      (isTr ? 'Okuma' : 'Reading', 0.62),
      (isTr ? 'Dinleme' : 'Listening', 0.54),
      (isTr ? 'Yazma' : 'Writing', 0.48),
      (isTr ? 'Konuşma' : 'Speaking', 0.44),
      (isTr ? 'Dil Bilgisi' : 'Grammar', 0.58),
    ];

    final cosmetics = [
      ('🦉', 'Bilge Baykuş', 0),
      ('🧑‍🚀', 'Astronot', 450),
      ('👑', 'Altın Taç', 800),
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // User Profile Header Card
        Card(
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 28,
                  backgroundColor:
                      const Color(0xFF4F46E5).withValues(alpha: 0.2),
                  child: Text(_equippedAvatar,
                      style: const TextStyle(fontSize: 28)),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Language Explorer',
                        style: TextStyle(
                            fontSize: 18, fontWeight: FontWeight.w900),
                      ),
                      Text(
                        '⚡ ${widget.state.totalXP} XP · 🪙 ${widget.state.totalCoins}',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'SRS: ${widget.state.verifiedWordCount} · %${widget.state.skillAvg}',
                        style: const TextStyle(
                            color: Color(0xFF2DD4BF),
                            fontWeight: FontWeight.bold,
                            fontSize: 12),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // 5 Skill Bars
        Card(
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  isTr ? '5 Temel Beceri' : '5 Core Skills',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 10),
                ...skills.map(
                  (sk) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(sk.$1, style: const TextStyle(fontSize: 12)),
                            Text('%${(sk.$2 * 100).round()}',
                                style: const TextStyle(fontSize: 12)),
                          ],
                        ),
                        const SizedBox(height: 4),
                        ClipRRect(
                          borderRadius: BorderRadius.circular(6),
                          child: LinearProgressIndicator(
                            value: sk.$2,
                            minHeight: 6,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        // App Language & Target Language Controls
        Card(
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.language),
                title: Text(isTr ? 'Uygulama Dili' : 'App Language'),
                trailing: DropdownButton<String>(
                  value: widget.state.appLanguage,
                  alignment: AlignmentDirectional.centerEnd,
                  underline: const SizedBox(),
                  items: const [
                    DropdownMenuItem(value: 'tr', child: Text('Türkçe')),
                    DropdownMenuItem(value: 'en', child: Text('English')),
                    DropdownMenuItem(value: 'de', child: Text('Deutsch')),
                  ],
                  onChanged: (v) {
                    if (v != null) widget.state.setAppLanguage(v);
                  },
                ),
              ),
              ListTile(
                leading: const Icon(Icons.school),
                title: Text(isTr ? 'Öğrenilen Dil' : 'Learning Language'),
                trailing: DropdownButton<String>(
                  value: widget.state.activeTargetLanguage,
                  alignment: AlignmentDirectional.centerEnd,
                  underline: const SizedBox(),
                  items: supportedLanguages
                      .map((l) => DropdownMenuItem(
                            value: l.code,
                            child: Text(isTr ? l.nameTr : l.nameEn),
                          ))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) widget.state.setTargetLanguage(v);
                  },
                ),
              ),
              SwitchListTile(
                secondary: const Icon(Icons.dark_mode),
                title: Text(isTr ? 'Koyu Tema' : 'Dark Theme'),
                value: widget.state.isDarkMode,
                onChanged: (_) => widget.state.toggleTheme(),
              ),
              ListTile(
                leading: const Icon(Icons.quiz_outlined, color: Color(0xFF2DD4BF)),
                title: Text(isTr
                    ? 'Başlangıç Kelime Seviye Testi (A1→C2)'
                    : 'Vocabulary Placement Test (A1→C2)'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () async {
                  final lvl = await Navigator.of(context).push<CEFRLevel>(
                    MaterialPageRoute(
                      builder: (_) => PlacementTestScreen(state: widget.state),
                    ),
                  );
                  if (lvl != null && context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(isTr
                            ? 'Seviyen güncellendi: ${lvl.code}'
                            : 'Level updated: ${lvl.code}'),
                      ),
                    );
                  }
                },
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Assignments Card
        Card(
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          child: ListTile(
            leading: const Icon(Icons.assignment_turned_in,
                color: Color(0xFF2DD4BF)),
            title: Text(
              isTr
                  ? 'B1 Akademik Kelime Ödevi ($_assignmentDone/50)'
                  : 'B1 Academic Assignment ($_assignmentDone/50)',
              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
            ),
            subtitle: Text(isTr ? 'Öğretmen: Zeynep Hoca' : 'Teacher: Zeynep'),
            trailing: FilledButton(
              onPressed: () {
                widget.state.addReward(20, 10);
                setState(() => _assignmentDone = (_assignmentDone + 5).clamp(0, 50));
              },
              child: const Text('+5'),
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Cosmetic Store
        Text(
          isTr ? 'Kozmetik Mağaza' : 'Cosmetic Store',
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
        ),
        const SizedBox(height: 8),
        Row(
          children: cosmetics.map((c) {
            final owned = _owned.contains(c.$1);
            return Expanded(
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    children: [
                      Text(c.$1, style: const TextStyle(fontSize: 26)),
                      const SizedBox(height: 4),
                      Text(c.$2,
                          style: const TextStyle(
                              fontSize: 11, fontWeight: FontWeight.bold),
                          overflow: TextOverflow.ellipsis),
                      const SizedBox(height: 6),
                      owned
                          ? OutlinedButton(
                              style: OutlinedButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 8)),
                              onPressed: () =>
                                  setState(() => _equippedAvatar = c.$1),
                              child: Text(
                                _equippedAvatar == c.$1
                                    ? (isTr ? 'Aktif ✓' : 'Equipped')
                                    : (isTr ? 'Kuşan' : 'Equip'),
                                style: const TextStyle(fontSize: 11),
                              ),
                            )
                          : FilledButton(
                              style: FilledButton.styleFrom(
                                padding:
                                    const EdgeInsets.symmetric(horizontal: 8),
                                backgroundColor: const Color(0xFF4F46E5),
                                foregroundColor: Colors.white,
                              ),
                              onPressed: () {
                                if (widget.state.spendCoins(c.$3)) {
                                  setState(() {
                                    _owned.add(c.$1);
                                    _equippedAvatar = c.$1;
                                  });
                                } else {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text(isTr
                                          ? 'Yetersiz coin!'
                                          : 'Not enough coins!'),
                                    ),
                                  );
                                }
                              },
                              child: Text(
                                '🪙 ${c.$3}',
                                style: const TextStyle(fontSize: 11),
                              ),
                            ),
                    ],
                  ),
                ),
              ),
            );
          }).toList(),
        ),
        const SizedBox(height: 14),

        // iOS & Android Home Screen Widget Preview
        Text(
          s.widgetPreviewTitle,
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
        ),
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(22),
            gradient: const LinearGradient(
              colors: [Color(0xFF0F1A36), Color(0xFF1E1B4B)],
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${s.wordOfTheDay} · ${w.cefr.name.toUpperCase()}',
                    style: const TextStyle(
                        color: Color(0xFF2DD4BF),
                        fontSize: 11,
                        fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    w.word,
                    style: const TextStyle(
                        color: Colors.white,
                        fontSize: 18,
                        fontWeight: FontWeight.w800),
                  ),
                  Text(
                    _widgetReveal
                        ? w.meaningFor(widget.state.appLanguage)
                        : '••••••',
                    style: const TextStyle(color: Colors.white70, fontSize: 13),
                  ),
                ],
              ),
              TextButton.icon(
                onPressed: () =>
                    setState(() => _widgetReveal = !_widgetReveal),
                icon: Icon(
                  _widgetReveal ? Icons.visibility_off : Icons.visibility,
                  color: const Color(0xFF2DD4BF),
                  size: 18,
                ),
                label: Text(
                  _widgetReveal ? s.hide : s.showMeaning,
                  style: const TextStyle(
                      color: Color(0xFF2DD4BF), fontSize: 12),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
