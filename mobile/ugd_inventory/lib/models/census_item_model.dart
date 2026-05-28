// lib/models/census_item_model.dart
// Ажурирано: photoPath поле за фотографија при попис

class CensusItemModel {
  final int? id;
  final int censusId;
  final int assetId;
  final String assetName;
  final String status;
  final String? notes;
  final String? photoPath; // Локална патека до фотографијата
  final DateTime scannedAt;
  final bool isSynced;

  CensusItemModel({
    this.id,
    required this.censusId,
    required this.assetId,
    required this.assetName,
    required this.status,
    this.notes,
    this.photoPath,
    required this.scannedAt,
    required this.isSynced,
  });

  // За зачувување во SQLite
  Map<String, dynamic> toMap() => {
        if (id != null) 'id': id,
        'censusId': censusId,
        'assetId': assetId,
        'assetName': assetName,
        'status': status,
        'notes': notes,
        'photoPath': photoPath,
        'scannedAt': scannedAt.toIso8601String(),
        'isSynced': isSynced ? 1 : 0,
      };

  // За читање од SQLite
  factory CensusItemModel.fromMap(Map<String, dynamic> map) =>
      CensusItemModel(
        id: map['id'] as int?,
        censusId: map['censusId'] as int,
        assetId: map['assetId'] as int,
        assetName: map['assetName'] as String,
        status: map['status'] as String,
        notes: map['notes'] as String?,
        photoPath: map['photoPath'] as String?,
        scannedAt: DateTime.parse(map['scannedAt'] as String),
        isSynced: (map['isSynced'] as int) == 1,
      );
}