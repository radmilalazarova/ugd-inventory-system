// lib/screens/home_screen.dart
// Ажурирано:
//   - Офлајн банер (жолта лента на врвот)
//   - Реални статистики од SQLite (скенирани денес)
//   - Sync статус (несинхронизирани записи)

import 'package:flutter/material.dart';
import '../services/auth_service.dart';
import '../services/sync_service.dart';
import '../services/connectivity_service.dart';
import '../services/database_service.dart';
import '../widgets/module_card.dart';
import 'qr_scanner_screen.dart';

class HomeScreen extends StatefulWidget {
  final VoidCallback onLogout;
  const HomeScreen({super.key, required this.onLogout});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final AuthService _authService = AuthService();
  final SyncService _syncService = SyncService();
  final ConnectivityService _connectivity = ConnectivityService();
  final DatabaseService _db = DatabaseService();

  AuthUser? _user;
  bool _isLoading = true;
  bool _isOnline = true;
  int _pendingSyncCount = 0;
  int _scannedToday = 0;

  @override
  void initState() {
    super.initState();
    _loadData();
    _listenConnectivity();
  }

  Future<void> _loadData() async {
    final user = await _authService.getCurrentUser();
    final pending = await _syncService.getPendingCount();
    final todayItems = await _db.getItemsScannedToday();

    if (mounted) {
      setState(() {
        _user = user;
        _pendingSyncCount = pending;
        _scannedToday = todayItems;
        _isLoading = false;
        _isOnline = _connectivity.isOnline;
      });
    }
  }

  void _listenConnectivity() {
    _connectivity.onlineStatus.listen((online) async {
      if (mounted) setState(() => _isOnline = online);

      // При поврзување — автоматски синхронизирај и освежи
      if (online) {
        final synced = await _syncService.syncPending();
        if (synced > 0 && mounted) {
          _showSyncSnackbar(synced);
        }
        await _refreshStats();
      }
    });
  }

  Future<void> _refreshStats() async {
    final pending = await _syncService.getPendingCount();
    final todayItems = await _db.getItemsScannedToday();
    if (mounted) {
      setState(() {
        _pendingSyncCount = pending;
        _scannedToday = todayItems;
      });
    }
  }

  void _showSyncSnackbar(int count) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('✓ Синхронизирани $count записи'),
        backgroundColor: const Color(0xFF10B981),
        duration: const Duration(seconds: 3),
      ),
    );
  }

  Future<void> _handleLogout() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Одјавување'),
        content: const Text('Дали сигурно сакаш да се одјавиш?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Откажи'),
          ),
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

    if (confirm == true && mounted) {
      await _authService.logout();
      widget.onLogout();
    }
  }

  void _openCensus() async {
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const QrScannerScreen(censusId: 1),
      ),
    );
    // По враќање — освежи ги статистиките
    await _refreshStats();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'УГД Инвентар',
          style: TextStyle(fontWeight: FontWeight.bold, color: Colors.white),
        ),
        backgroundColor: const Color(0xFF1E40AF),
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.logout, color: Colors.white),
            tooltip: 'Одјави се',
            onPressed: _handleLogout,
          ),
        ],
      ),
      backgroundColor: const Color(0xFFF8FAFC),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                // ── Офлајн банер ────────────────────────────────
                if (!_isOnline)
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(
                        vertical: 8, horizontal: 16),
                    color: const Color(0xFFF59E0B),
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.wifi_off, color: Colors.white, size: 16),
                        SizedBox(width: 8),
                        Text(
                          'Офлајн режим — нема поврзаност со интернет',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 13,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),

                // ── Банер за несинхронизирани записи ────────────
                if (_isOnline && _pendingSyncCount > 0)
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(
                        vertical: 8, horizontal: 16),
                    color: const Color(0xFF1E40AF).withOpacity(0.9),
                    child: Row(
                      children: [
                        const Icon(Icons.sync, color: Colors.white, size: 16),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            '$_pendingSyncCount записи чекаат синхронизација',
                            style: const TextStyle(
                                color: Colors.white, fontSize: 13),
                          ),
                        ),
                        GestureDetector(
                          onTap: () async {
                            final synced = await _syncService.syncPending();
                            if (synced > 0) _showSyncSnackbar(synced);
                            await _refreshStats();
                          },
                          child: const Text(
                            'Синхронизирај',
                            style: TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                              fontSize: 13,
                              decoration: TextDecoration.underline,
                              decorationColor: Colors.white,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                // ── Главна содржина ──────────────────────────────
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildUserCard(),
                        const SizedBox(height: 28),
                        const Text(
                          'Модули',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF1E293B),
                          ),
                        ),
                        const SizedBox(height: 14),
                        _buildModulesGrid(),
                        const SizedBox(height: 28),
                        _buildQuickStats(),
                      ],
                    ),
                  ),
                ),
              ],
            ),
    );
  }

  Widget _buildUserCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF1E40AF), Color(0xFF3B82F6)],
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
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.2),
              borderRadius: BorderRadius.circular(28),
            ),
            child: const Icon(Icons.person, color: Colors.white, size: 30),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Добредојде,',
                  style: TextStyle(
                    color: Colors.white.withOpacity(0.8),
                    fontSize: 13,
                  ),
                ),
                Text(
                  _user?.name ?? 'Корисник',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 6),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 3),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        _user?.role ?? 'Вработен',
                        style: const TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                            fontWeight: FontWeight.w500),
                      ),
                    ),
                    const SizedBox(width: 8),
                    // Онлајн/офлајн индикатор во картичката
                    Icon(
                      _isOnline ? Icons.wifi : Icons.wifi_off,
                      color: _isOnline
                          ? Colors.greenAccent
                          : Colors.orangeAccent,
                      size: 16,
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

  Widget _buildModulesGrid() {
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      crossAxisSpacing: 14,
      mainAxisSpacing: 14,
      childAspectRatio: 1.0,
      children: [
        ModuleCard(
          icon: Icons.qr_code_scanner,
          title: 'Попис',
          subtitle: 'Скенирај QR кодови',
          color: const Color(0xFF0EA5E9),
          onTap: _openCensus,
        ),
        ModuleCard(
          icon: Icons.inventory_2,
          title: 'Мој инвентар',
          subtitle: 'Задолжени средства',
          color: const Color(0xFF10B981),
          onTap: () => ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Наскоро достапно')),
          ),
        ),
        ModuleCard(
          icon: Icons.notifications_outlined,
          title: 'Известувања',
          subtitle: 'Пораки и аларми',
          color: const Color(0xFFF59E0B),
          onTap: () => ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Наскоро достапно')),
          ),
        ),
        ModuleCard(
          icon: Icons.bar_chart_outlined,
          title: 'Извештаи',
          subtitle: 'Прегледај извештаи',
          color: const Color(0xFF8B5CF6),
          onTap: () => ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Наскоро достапно')),
          ),
        ),
      ],
    );
  }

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
        Row(
          children: [
            Expanded(
              child: _buildStatCard(
                label: 'Скенирани денес',
                value: '$_scannedToday',
                icon: Icons.qr_code_scanner,
                color: const Color(0xFF0EA5E9),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _buildStatCard(
                label: 'Несинхронизирани',
                value: '$_pendingSyncCount',
                icon: Icons.cloud_upload_outlined,
                color: _pendingSyncCount > 0
                    ? const Color(0xFFF59E0B)
                    : const Color(0xFF10B981),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _buildStatCard(
                label: 'Статус',
                value: _isOnline ? 'Онлајн' : 'Офлајн',
                icon: _isOnline ? Icons.wifi : Icons.wifi_off,
                color: _isOnline
                    ? const Color(0xFF10B981)
                    : const Color(0xFFF59E0B),
              ),
            ),
          ],
        ),
      ],
    );
  }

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
        border: Border.all(color: color.withOpacity(0.2)),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          Text(
            label,
            style: const TextStyle(fontSize: 11, color: Color(0xFF94A3B8)),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}