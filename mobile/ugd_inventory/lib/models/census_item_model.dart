// lib/models/census_item_model.dart
// Претставува еден скениран запис при попис
// Се зачувува локално (SQLite) кога нема интернет

class CensusItemModel {
  final int? id;              // null додека не е синхронизиран
  final int censusId;         // Кој попис е
  final int assetId;          // Кое средство е скенирано
  final String assetName;     // За приказ без дополнителен API повик
  final String status;        // "Found", "Missing", "Damaged"
  final String? notes;        // Опционален коментар
  final DateTime scannedAt;
  final bool isSynced;        // Дали е испратено на сервер

  CensusItemModel({
    this.id,
    required this.censusId,
    required this.assetId,
    required this.assetName,
    required this.status,
    this.notes,
    required this.scannedAt,
    this.isSynced = false,    // Нов запис = уште не е синхронизиран
  });

  // За зачувување во SQLite
  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'censusId': censusId,
      'assetId': assetId,
      'assetName': assetName,
      'status': status,
      'notes': notes,
      'scannedAt': scannedAt.toIso8601String(),
      'isSynced': isSynced ? 1 : 0, // SQLite нема bool, користи 0/1
    };
  }

  // Читање од SQLite
  factory CensusItemModel.fromMap(Map<String, dynamic> map) {
    return CensusItemModel(
      id: map['id'],
      censusId: map['censusId'],
      assetId: map['assetId'],
      assetName: map['assetName'],
      status: map['status'],
      notes: map['notes'],
      scannedAt: DateTime.parse(map['scannedAt']),
      isSynced: map['isSynced'] == 1,
    );
  }
}