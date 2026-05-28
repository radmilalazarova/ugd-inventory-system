// lib/services/database_service.dart
// Ажурирано:
//   - photoPath колона во census_items
//   - getItemsScannedToday() за статистики на HomeScreen
//   - DB верзија 2 со миграција

import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import '../models/census_item_model.dart';

class DatabaseService {
  static final DatabaseService _instance = DatabaseService._internal();
  factory DatabaseService() => _instance;
  DatabaseService._internal();

  Database? _database;

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, 'ugd_inventory.db');

    return await openDatabase(
      path,
      version: 2, // Зголемена верзија за миграција
      onCreate: _createTables,
      onUpgrade: _onUpgrade,
    );
  }

  Future<void> _createTables(Database db, int version) async {
    await db.execute('''
      CREATE TABLE census_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        censusId INTEGER NOT NULL,
        assetId INTEGER NOT NULL,
        assetName TEXT NOT NULL,
        status TEXT NOT NULL,
        notes TEXT,
        photoPath TEXT,
        scannedAt TEXT NOT NULL,
        isSynced INTEGER DEFAULT 0
      )
    ''');
  }

  // Миграција: додај photoPath колона ако надградуваме од верзија 1
  Future<void> _onUpgrade(Database db, int oldVersion, int newVersion) async {
    if (oldVersion < 2) {
      await db.execute(
        'ALTER TABLE census_items ADD COLUMN photoPath TEXT',
      );
    }
  }

  // ── CRUD ─────────────────────────────────────────────────────

  Future<int> insertCensusItem(CensusItemModel item) async {
    final db = await database;
    return await db.insert('census_items', item.toMap());
  }

  Future<List<CensusItemModel>> getUnsyncedItems() async {
    final db = await database;
    final maps = await db.query(
      'census_items',
      where: 'isSynced = ?',
      whereArgs: [0],
    );
    return maps.map((m) => CensusItemModel.fromMap(m)).toList();
  }

  Future<void> markAsSynced(int id) async {
    final db = await database;
    await db.update(
      'census_items',
      {'isSynced': 1},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<List<CensusItemModel>> getItemsForCensus(int censusId) async {
    final db = await database;
    final maps = await db.query(
      'census_items',
      where: 'censusId = ?',
      whereArgs: [censusId],
    );
    return maps.map((m) => CensusItemModel.fromMap(m)).toList();
  }

  // Врати го бројот на скенирани средства денес (за HomeScreen статистики)
  Future<int> getItemsScannedToday() async {
    final db = await database;
    final today = DateTime.now();
    // Почеток и крај на денешниот ден во ISO 8601 формат
    final startOfDay = DateTime(today.year, today.month, today.day)
        .toIso8601String();
    final endOfDay = DateTime(today.year, today.month, today.day, 23, 59, 59)
        .toIso8601String();

    final result = await db.rawQuery(
      'SELECT COUNT(*) as count FROM census_items WHERE scannedAt >= ? AND scannedAt <= ?',
      [startOfDay, endOfDay],
    );
    return result.first['count'] as int? ?? 0;
  }
}