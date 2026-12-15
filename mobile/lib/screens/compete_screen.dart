import 'package:flutter/material.dart';
import '../data/sample_data.dart';
import '../l10n/app_strings.dart';
import '../services/wordquest_state.dart';

class CompeteScreen extends StatefulWidget {
  final WordQuestState state;

  const CompeteScreen({super.key, required this.state});

  @override
  State<CompeteScreen> createState() => _CompeteScreenState();
}

class _CompeteScreenState extends State<CompeteScreen> {
  int _likes1 = 4;
  int _likes2 = 3;

  @override
  Widget build(BuildContext context) {
    final s = AppStrings.of(widget.state.appLanguage);
    final isTr = widget.state.appLanguage == 'tr';

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(
          s.competeTitle,
          style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900),
        ),
        const SizedBox(height: 12),

        // Live Event Card
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            gradient: const LinearGradient(
              colors: [Color(0xFF312E81), Color(0xFF4F46E5)],
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      isTr ? 'Canlı · 60sn Kelime Avı' : 'Live · 60s Word Hunt',
                      style: const TextStyle(
                          color: Color(0xFF2DD4BF),
                          fontWeight: FontWeight.bold,
                          fontSize: 12),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      isTr
                          ? 'Pay-to-win yok · Adil yarışma'
                          : 'Zero pay-to-win · Fair competition',
                      style: const TextStyle(color: Colors.white, fontSize: 13),
                    ),
                  ],
                ),
              ),
              FilledButton(
                style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF2DD4BF),
                    foregroundColor: Colors.black),
                onPressed: () => widget.state.addReward(30, 15),
                child: const Text('+30 XP'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        SizedBox(
          height: 40,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: ['Bronz', 'Gümüş', 'Altın', 'Platin', 'Elmas', 'Usta', 'Efsane']
                .map(
                  (lg) => Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: Chip(
                      backgroundColor: lg == 'Altın'
                          ? const Color(0xFF4F46E5).withValues(alpha: 0.25)
                          : null,
                      side: lg == 'Altın'
                          ? const BorderSide(color: Color(0xFF6366F1))
                          : null,
                      label: Text(
                        lg,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: lg == 'Altın' ? const Color(0xFF2DD4BF) : null,
                        ),
                      ),
                    ),
                  ),
                )
                .toList(),
          ),
        ),
        const SizedBox(height: 12),

        ...(() {
          final sorted = List.of(mobileLeaderboard)
            ..sort((a, b) => b.xp.compareTo(a.xp));
          return sorted;
        })().asMap().entries.map((entry) {
          final idx = entry.key;
          final user = entry.value;
          return Card(
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              leading: CircleAvatar(child: Text('${idx + 1}')),
              title: Text('${user.avatar} ${user.username}'),
              subtitle: Text('${user.league} · ${user.verifiedWords} SRS'),
              trailing: Text(
                '${user.xp} XP',
                style: const TextStyle(
                    fontWeight: FontWeight.bold, color: Color(0xFF2DD4BF)),
              ),
            ),
          );
        }),
        const SizedBox(height: 14),

        // Peer Correction Feed
        Text(
          isTr ? 'Dil Değişim & Cümle Düzeltme' : 'Peer Correction Feed',
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
        ),
        const SizedBox(height: 8),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('AyseKaya',
                        style: TextStyle(fontWeight: FontWeight.bold)),
                    TextButton(
                      onPressed: () => setState(() => _likes1++),
                      child: Text('👍 $_likes1'),
                    ),
                  ],
                ),
                const Text('Yesterday I go to the library.'),
                const SizedBox(height: 6),
                Text(
                  isTr
                      ? '✓ Düzeltme: Yesterday I went to the library.'
                      : '✓ Peer Correction: Yesterday I went to the library.',
                  style: const TextStyle(color: Color(0xFF10B981), fontSize: 12),
                ),
              ],
            ),
          ),
        ),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Elena_V',
                        style: TextStyle(fontWeight: FontWeight.bold)),
                    TextButton(
                      onPressed: () => setState(() => _likes2++),
                      child: Text('👍 $_likes2'),
                    ),
                  ],
                ),
                const Text('Great opportunity for collaborate.'),
                const SizedBox(height: 6),
                Text(
                  isTr
                      ? '✓ Düzeltme: Great opportunity to collaborate.'
                      : '✓ Peer Correction: Great opportunity to collaborate.',
                  style: const TextStyle(color: Color(0xFF10B981), fontSize: 12),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
