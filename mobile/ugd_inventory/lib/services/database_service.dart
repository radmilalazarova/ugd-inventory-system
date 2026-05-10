// lib/services/database_service.dart
// Локална SQLite база за offline работа при попис
// Кога нема интернет — записите се чуваат тука
// При поврзување — се синхронизираат со серверот

import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import '../models/census_item_model.dart';

class DatabaseService {
  // Singleton pattern — само една инстанца низ целата апликација
  static final DatabaseService _instance = DatabaseService._internal();
  factory DatabaseService() => _instance;
  DatabaseService._internal();

  Database? _database;

  // Иницијализирај ја базата (еднаш при старт)
  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    // Патека до базата на уредот
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, 'ugd_inventory.db');

    return await openDatabase(
      path,
      version: 1,
      onCreate: _createTables, // Креирај табели при прво стартување
    );
  }

  // SQL за креирање на табели
  Future<void> _createTables(Database db, int version) async {
    await db.execute('''
      CREATE TABLE census_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        censusId INTEGER NOT NULL,
        assetId INTEGER NOT NULL,
        assetName TEXT NOT NULL,
        status TEXT NOT NULL,
        notes TEXT,
        scannedAt TEXT NOT NULL,
        isSynced INTEGER DEFAULT 0
      )
    ''');
    // isSynced: 0 = чека синхронизација, 1 = испратено на сервер
  }

  // ── CRUD операции ─────────────────────────────────────────

  // Зачувај нов скениран запис локално
  Future<int> insertCensusItem(CensusItemModel item) async {
    final db = await database;
    return await db.insert('census_items', item.toMap());
  }

  // Земи сите несинхронизирани записи (isSynced = 0)
  Future<List<CensusItemModel>> getUnsyncedItems() async {
    final db = await database;
    final maps = await db.query(
      'census_items',
      where: 'isSynced = ?',
      whereArgs: [0],
    );
    return maps.map((m) => CensusItemModel.fromMap(m)).toList();
  }

  // Означи запис како синхронизиран
  Future<void> markAsSynced(int id) async {
    final db = await database;
    await db.update(
      'census_items',
      {'isSynced': 1},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // Земи сите записи за одреден попис
  Future<List<CensusItemModel>> getItemsForCensus(int censusId) async {
    final db = await database;
    final maps = await db.query(
      'census_items',
      where: 'censusId = ?',
      whereArgs: [censusId],
    );
    return maps.map((m) => CensusItemModel.fromMap(m)).toList();
  }
}