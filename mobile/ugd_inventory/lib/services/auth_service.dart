// lib/services/auth_service.dart
// Сервис за автентикација
// Чува и чита корисник од flutter_secure_storage

import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

// Модел за логираниот корисник
class AuthUser {
  final String id;
  final String name;
  final String email;
  final String role;

  AuthUser({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
  });

  // Конвертирај во JSON за зачувување
  Map<String, dynamic> toJson() => {
    'id': id,
    'name': name,
    'email': email,
    'role': role,
  };

  // Прочитај од JSON
  factory AuthUser.fromJson(Map<String, dynamic> json) => AuthUser(
    id: json['id'],
    name: json['name'],
    email: json['email'],
    role: json['role'],
  );
}

class AuthService {
  // flutter_secure_storage чува податоци во:
  // iOS Keychain / Android Keystore — многу побезбедно од SharedPreferences
  final _storage = const FlutterSecureStorage();

  // Клуч под кој го чуваме корисникот
  static const String _userKey = 'auth_user';

  // Mock корисник за development тестирање
  static final AuthUser _mockUser = AuthUser(
    id: 'mock-user-123',
    name: 'Тест Администратор',
    email: 'test@ugd.edu.mk',
    role: 'Inventory-Admin',
  );

  // Логирање — зачувај го корисникот во SecureStorage
  Future<AuthUser?> login() async {
    // Зачувај го mock корисникот
    await _storage.write(
      key: _userKey,
      value: jsonEncode(_mockUser.toJson()),
    );
    return _mockUser;
  }

  // Одјавување — избриши го токенот
  Future<void> logout() async {
    await _storage.delete(key: _userKey);
  }

  // Земи го тековниот корисник (ако е логиран)
  Future<AuthUser?> getCurrentUser() async {
    final userJson = await _storage.read(key: _userKey);
    if (userJson == null) return null;
    return AuthUser.fromJson(jsonDecode(userJson));
  }

  // Брза проверка дали е логиран
  Future<bool> isAuthenticated() async {
    final user = await getCurrentUser();
    return user != null;
  }
}