// lib/services/sync_service.dart
// Синхронизира несинхронизирани SQLite записи со серверот
// Се повикува при:
//   - Поврзување на интернет (преку ConnectivityService)
//   - Рачно при отворање на QrScannerScreen
//   - По секое успешно скенирање

import 'database_service.dart';
import 'api_service.dart';
import 'connectivity_service.dart';

class SyncService {
  static final SyncService _instance = SyncService._internal();
  factory SyncService() => _instance;
  SyncService._internal();

  final DatabaseService _db = DatabaseService();
  final ApiService _api = ApiService();
  final ConnectivityService _connectivity = ConnectivityService();

  bool _isSyncing = false;

  // Обиди се да ги синхронизираш сите несинхронизирани записи
  // Враќа: број на успешно синхронизирани записи
  Future<int> syncPending() async {
    // Не синхронизирај ако: нема интернет, или веќе синхронизираме
    if (!_connectivity.isOnline || _isSyncing) return 0;

    _isSyncing = true;
    int syncedCount = 0;

    try {
      final pending = await _db.getUnsyncedItems();

      for (final item in pending) {
        try {
          final success = await _api.submitCensusItem(
            censusId: item.censusId,
            assetId: item.assetId,
            status: item.status,
            notes: item.notes,
          );

          if (success && item.id != null) {
            await _db.markAsSynced(item.id!);
            syncedCount++;
          }
        } catch (_) {
          // Еден запис не успеа — продолжи со следниот
          continue;
        }
      }
    } finally {
      _isSyncing = false;
    }

    return syncedCount;
  }

  // Земи го бројот на несинхронизирани записи (за UI индикатор)
  Future<int> getPendingCount() async {
    final items = await _db.getUnsyncedItems();
    return items.length;
  }
}