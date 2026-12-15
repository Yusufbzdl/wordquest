import 'package:flutter/material.dart';
import 'l10n/app_strings.dart';
import 'screens/compete_screen.dart';
import 'screens/games_screen.dart';
import 'screens/home_screen.dart';
import 'screens/learn_screen.dart';
import 'screens/profile_screen.dart';
import 'services/wordquest_state.dart';

void main() {
  runApp(const WordQuestApp());
}

class WordQuestApp extends StatefulWidget {
  const WordQuestApp({super.key});

  @override
  State<WordQuestApp> createState() => _WordQuestAppState();
}

class _WordQuestAppState extends State<WordQuestApp> {
  final WordQuestState _state = WordQuestState();
  int _tabIndex = 0;

  ThemeData _buildTheme(Brightness brightness) {
    final isDark = brightness == Brightness.dark;
    final bg = isDark ? const Color(0xFF060B18) : const Color(0xFFF1F5F9);
    final card = isDark ? const Color(0xFF0F1A36) : Colors.white;
    final border = isDark ? const Color(0xFF1E2D4D) : const Color(0xFFE2E8F0);

    return ThemeData(
      brightness: brightness,
      scaffoldBackgroundColor: bg,
      cardColor: card,
      colorScheme: ColorScheme.fromSeed(
        seedColor: const Color(0xFF4F46E5),
        brightness: brightness,
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: card,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        shape: Border(bottom: BorderSide(color: border, width: 1)),
      ),
      cardTheme: CardThemeData(
        color: card,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: border, width: 1),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: card,
        surfaceTintColor: Colors.transparent,
        indicatorColor: const Color(0xFF4F46E5).withValues(alpha: 0.2),
        height: 68,
      ),
      useMaterial3: true,
    );
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _state,
      builder: (context, _) {
        final s = AppStrings.of(_state.appLanguage);
        final screens = [
          HomeScreen(
            state: _state,
            onGoToLearn: () => setState(() => _tabIndex = 1),
            onGoToGames: () => setState(() => _tabIndex = 2),
          ),
          LearnScreen(state: _state),
          GamesScreen(state: _state),
          CompeteScreen(state: _state),
          ProfileScreen(state: _state),
        ];

        return MaterialApp(
          title: 'WordQuest',
          debugShowCheckedModeBanner: false,
          theme: _buildTheme(Brightness.light),
          darkTheme: _buildTheme(Brightness.dark),
          themeMode: _state.isDarkMode ? ThemeMode.dark : ThemeMode.light,
          home: Container(
            color: _state.isDarkMode
                ? const Color(0xFF030712)
                : const Color(0xFFE2E8F0),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: Scaffold(
                appBar: AppBar(
                  titleSpacing: 14,
                  title: Row(
                    children: [
                      Container(
                        width: 32,
                        height: 32,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(10),
                          gradient: const LinearGradient(
                            colors: [Color(0xFF4F46E5), Color(0xFF2DD4BF)],
                          ),
                        ),
                        child: const Center(
                          child: Text(
                            'W',
                            style: TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w900,
                              fontSize: 16,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      const Text(
                        'WordQuest',
                        style: TextStyle(
                            fontWeight: FontWeight.w900, fontSize: 18),
                      ),
                    ],
                  ),
                  actions: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.orange.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        '🔥 ${_state.streakDays}',
                        style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 12,
                            color: Colors.orange),
                      ),
                    ),
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFF6366F1).withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        '⚡ ${_state.totalXP}',
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 12,
                          color: Color(0xFF2DD4BF),
                        ),
                      ),
                    ),
                    IconButton(
                      icon: Icon(
                        _state.isDarkMode
                            ? Icons.light_mode_outlined
                            : Icons.dark_mode_outlined,
                        size: 20,
                      ),
                      onPressed: _state.toggleTheme,
                    ),
                  ],
                ),
                body: screens[_tabIndex],
                bottomNavigationBar: NavigationBar(
                  selectedIndex: _tabIndex,
                  onDestinationSelected: (idx) =>
                      setState(() => _tabIndex = idx),
                  destinations: [
                    NavigationDestination(
                        icon: const Icon(Icons.home_outlined),
                        selectedIcon: const Icon(Icons.home),
                        label: s.navHome),
                    NavigationDestination(
                        icon: const Icon(Icons.menu_book_outlined),
                        selectedIcon: const Icon(Icons.menu_book),
                        label: s.navLearn),
                    NavigationDestination(
                        icon: const Icon(Icons.videogame_asset_outlined),
                        selectedIcon: const Icon(Icons.videogame_asset),
                        label: s.navGames),
                    NavigationDestination(
                        icon: const Icon(Icons.emoji_events_outlined),
                        selectedIcon: const Icon(Icons.emoji_events),
                        label: s.navCompete),
                    NavigationDestination(
                        icon: const Icon(Icons.person_outline),
                        selectedIcon: const Icon(Icons.person),
                        label: s.navProfile),
                  ],
                ),
              ),
            ),
            ),
          ),
        );
      },
    );
  }
}
