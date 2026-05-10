// lib/screens/home_screen.dart
//
// HomeScreen е главниот екран по логирањето.
// Прикажува:
//   - Картичка со информации за логираниот корисник
//   - Grid со модули (Попис, Инвентар, Известувања, Извештаи)
//
// При отворање (initState) → го вчитува корисникот од AuthService
// При клик на Попис → отвора QrScannerScreen
// При одјавување → се враќа на LoginScreen преку onLogout callback

import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../widgets/module_card.dart';
import 'qr_scanner_screen.dart';

class HomeScreen extends StatefulWidget {
  // onLogout е callback функција — кога корисникот се одјавува,
  // HomeScreen го повикува ова и AppRouter го прикажува LoginScreen
  final VoidCallback onLogout;

  const HomeScreen({super.key, required this.onLogout});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  // Сервисот за автентикација — го користиме за земање на корисникот
  final AuthService _authService = AuthService();

  // Логираниот корисник — почнува како null (уште не е вчитан)
  AuthUser? _user;

  // Дали моментално вчитуваме — за loading индикатор
  bool _isLoading = true;

  // initState се повикува ЕДНАШ кога екранот се создава
  // Еквивалент на useEffect([], []) во React
  @override
  void initState() {
    super.initState(); // Секогаш повикај го parent initState прво
    _loadUser();       // Вчитај го корисникот при отворање
  }

  // Асинхрона функција за вчитување на корисникот
  Future<void> _loadUser() async {
    // Земи го зачуваниот корисник од flutter_secure_storage
    final user = await _authService.getCurrentUser();

    // mounted проверува дали Widget сè уште е на екранот
    // Ако корисникот го затворил екранот додека чекавме — не ажурирај
    if (mounted) {
      setState(() {
        _user = user;
        _isLoading = false;
      });
    }
  }

  // Функција за одјавување
  Future<void> _handleLogout() async {
    // Прикажи confirmation dialog пред одјавување
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Одјавување'),
        content: const Text('Дали сигурно сакаш да се одјавиш?'),
        actions: [
          // TextButton за откажување
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Откажи'),
          ),
          // ElevatedButton за потврда
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFEF4444),
              foregroundColor: Colors.white,
            ),
            child: const Text('Одјави се'),
          ),
        ],
      ),
    );

    // Ако корисникот потврдил → одјави
    if (confirm == true && mounted) {
      await _authService.logout(); // Избриши го токенот
      widget.onLogout();           // Кажи на AppRouter да прикаже LoginScreen
    }
  }

  // Навигација кон QR Scanner за попис
  void _openCensus() {
    // Navigator.push додава нов екран врз тековниот (Stack навигација)
    Navigator.push(
      context,
      MaterialPageRoute(
        // censusId: 1 е хардкодирано засега
        // Подоцна ќе го земаме од API (активен попис)
        builder: (context) => const QrScannerScreen(censusId: 1),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      // AppBar — горната лента со наслов и копчиња
      appBar: AppBar(
        // Наслов на апликацијата
        title: const Text(
          'УГД Инвентар',
          style: TextStyle(
            fontWeight: FontWeight.bold,
            color: Colors.white,
          ),
        ),
        backgroundColor: const Color(0xFF1E40AF), // УГД сина
        elevation: 0, // Без сенка под AppBar
        actions: [
          // Копче за одјавување горе десно
          IconButton(
            icon: const Icon(Icons.logout, color: Colors.white),
            tooltip: 'Одјави се',
            onPressed: _handleLogout,
          ),
        ],
      ),

      // Позадина на екранот
      backgroundColor: const Color(0xFFF8FAFC),

      // SingleChildScrollView дозволува скролирање ако содржината е поголема
      body: _isLoading
          // Ако вчитуваме → прикажи spinner во центарот
          ? const Center(child: CircularProgressIndicator())
          // Иначе → прикажи содржина
          : SingleChildScrollView(
              // Padding: простор околу целата содржина
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // ── Картичка за корисникот ─────────────────────
                  _buildUserCard(),

                  // Простор меѓу картичките
                  const SizedBox(height: 28),

                  // ── Наслов за модулите ─────────────────────────
                  const Text(
                    'Модули',
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF1E293B),
                    ),
                  ),

                  const SizedBox(height: 14),

                  // ── Grid со модули ─────────────────────────────
                  _buildModulesGrid(),

                  const SizedBox(height: 28),

                  // ── Брзи статистики ────────────────────────────
                  _buildQuickStats(),
                ],
              ),
            ),
    );
  }

  // ── Помошни методи за градење на UI делови ─────────────────────

  // Картичка со информации за логираниот корисник
  Widget _buildUserCard() {
    return Container(
      width: double.infinity, // Целата ширина на екранот
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        // Градиент позадина — посветла горе, потемна долу
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            Color(0xFF1E40AF), // Темно сина
            Color(0xFF3B82F6), // Посветла сина
          ],
        ),
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF1E40AF).withOpacity(0.3),
            blurRadius: 16,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Row(
        children: [
          // Аватар — кружна икона за корисникот
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.2),
              borderRadius: BorderRadius.circular(28), // Круг
            ),
            child: const Center(
              child: Icon(
                Icons.person,
                color: Colors.white,
                size: 30,
              ),
            ),
          ),

          const SizedBox(width: 16),

          // Текст информации — Expanded зазема ја остатокот од редот
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Поздрав со името на корисникот
                Text(
                  'Добредојде,',
                  style: TextStyle(
                    color: Colors.white.withOpacity(0.8),
                    fontSize: 13,
                  ),
                ),
                Text(
                  // ?? оператор: ако _user е null, прикажи 'Корисник'
                  _user?.name ?? 'Корисник',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),

                const SizedBox(height: 6),

                // Чип со улогата на корисникот
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Text(
                    _user?.role ?? 'Вработен',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Grid со модули — 2 картички по ред
  Widget _buildModulesGrid() {
    return GridView.count(
      // shrinkWrap: true = Grid ја зазема само потребната висина
      // Без ова, GridView би сакал да биде бесконечно висок
      shrinkWrap: true,

      // physics: NeverScrollableScrollPhysics() = не скролирај Grid-от
      // Наместо тоа, SingleChildScrollView (родителот) скролира
      physics: const NeverScrollableScrollPhysics(),

      // Број на колони
      crossAxisCount: 2,

      // Растојание меѓу картичките
      crossAxisSpacing: 14,
      mainAxisSpacing: 14,

      // Однос ширина/висина на секоја картичка (1:1 = квадрат)
      childAspectRatio: 1.0,

      children: [
        // ── Попис ───────────────────────────────────────────────
        ModuleCard(
          icon: Icons.qr_code_scanner,
          title: 'Попис',
          subtitle: 'Скенирај QR кодови',
          color: const Color(0xFF0EA5E9), // Сина
          onTap: _openCensus, // Отвори QR Scanner
        ),

        // ── Мој инвентар ────────────────────────────────────────
        ModuleCard(
          icon: Icons.inventory_2,
          title: 'Мој инвентар',
          subtitle: 'Задолжени средства',
          color: const Color(0xFF10B981), // Зелена
          onTap: () {
            // TODO: Navigator.push до MyAssetsScreen
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Наскоро достапно')),
            );
          },
        ),

        // ── Известувања ─────────────────────────────────────────
        ModuleCard(
          icon: Icons.notifications_outlined,
          title: 'Известувања',
          subtitle: 'Пораки и аларми',
          color: const Color(0xFFF59E0B), // Жолта
          onTap: () {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Наскоро достапно')),
            );
          },
        ),

        // ── Извештаи ────────────────────────────────────────────
        ModuleCard(
          icon: Icons.bar_chart_outlined,
          title: 'Извештаи',
          subtitle: 'Прегледај извештаи',
          color: const Color(0xFF8B5CF6), // Виолетова
          onTap: () {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Наскоро достапно')),
            );
          },
        ),
      ],
    );
  }

  // Брзи статистики — картички со бројки
  Widget _buildQuickStats() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Статистики',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: Color(0xFF1E293B),
          ),
        ),

        const SizedBox(height: 14),

        // Row со 3 статистики еден до друг
        Row(
          children: [
            // Expanded ги прави сите 3 еднакво широки
            Expanded(
              child: _buildStatCard(
                label: 'Задолжени',
                value: '12',          // Хардкодирано засега
                icon: Icons.inventory_2_outlined,
                color: const Color(0xFF0EA5E9),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _buildStatCard(
                label: 'Оштетени',
                value: '2',
                icon: Icons.warning_amber_outlined,
                color: const Color(0xFFF59E0B),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _buildStatCard(
                label: 'Скенирани',
                value: '0',
                icon: Icons.qr_code_scanner,
                color: const Color(0xFF10B981),
              ),
            ),
          ],
        ),
      ],
    );
  }

  // Помошна функција за поединечна статистичка картичка
  Widget _buildStatCard({
    required String label,
    required String value,
    required IconData icon,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: color.withOpacity(0.2),
        ),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          Text(
            label,
            style: const TextStyle(
              fontSize: 11,
              color: Color(0xFF94A3B8),
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}