// lib/services/api_service.dart
// Централен сервис за комуникација со .NET backend
// Еквивалент на apiFetch() во React

import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../config/app_config.dart';
import '../models/asset_model.dart';
import 'dart:io';
import 'package:flutter/foundation.dart'; // ← ДОДАЈ ОВА

class ApiService {
  final _storage = const FlutterSecureStorage();

  // Земи го JWT токенот зачуван при логирање
  Future<Map<String, String>> _getHeaders() async {
  final token = await _storage.read(key: 'auth_token');
  debugPrint('>>> TOKEN: ${token != null ? "постои" : "НЕМА ТОКЕН!"}');
  return {
    'Content-Type': 'application/json',
    if (token != null) 'Authorization': 'Bearer $token',
  };
}

  // ── Assets ──────────────────────────────────────────────────

  // Земи го средството по QR код вредност
  // Се повикува веднаш по скенирање
 Future<AssetModel?> getAssetByQrCode(String qrCode) async {
  if (AppConfig.isMockAuth) {
    return _getMockAsset(qrCode);
  }

  try {
    String cleanCode = qrCode;
    if (qrCode.contains('/assets/')) {
      cleanCode = qrCode.split('/assets/').last.trim();
    }

    debugPrint('>>> ОРИГИНАЛЕН QR: "$qrCode"');
    debugPrint('>>> CLEAN CODE: "$cleanCode"');

    final headers = await _getHeaders();
    final url = '${AppConfig.apiBaseUrl}/assets/qr/$cleanCode';
    debugPrint('>>> URL: "$url"');
    debugPrint('>>> HEADERS: $headers');

    final response = await http.get(
      Uri.parse(url),
      headers: headers,
    );

    debugPrint('>>> STATUS CODE: ${response.statusCode}');
    debugPrint('>>> RESPONSE BODY: ${response.body}');

    if (response.statusCode == 200) {
      final json = jsonDecode(response.body);
      return AssetModel.fromJson(json);
    }
    return null;
  } catch (e) {
    debugPrint('>>> ГРЕШКА: $e');
    return null;
  }
}

  // ── Census ──────────────────────────────────────────────────

  // Испрати скениран попис запис на сервер
  Future<bool> submitCensusItem({
    required int censusId,
    required int assetId,
    required String status,
    String? notes,
  }) async {
    if (AppConfig.isMockAuth) return true; // Mock: секогаш успешно

    try {
      final headers = await _getHeaders();
      final response = await http.post(
        Uri.parse('${AppConfig.apiBaseUrl}/census/$censusId/items'),
        headers: headers,
        body: jsonEncode({
          'assetId': assetId,
          'status': status,
          'notes': notes,
        }),
      );
      return response.statusCode == 201;
    } catch (e) {
      return false; // Нема интернет — запишување локално
    }
  }

  // ── Mock податоци за тестирање ───────────────────────────────

  AssetModel _getMockAsset(String qrCode) {
    return AssetModel(
      id: 1,
      inventoryNumber: 'INV-2024-001',
      name: 'Dell Laptop XPS 15',
      description: 'Лаптоп за развој',
      qrCode: qrCode,
      status: 'Active',
      purchaseDate: DateTime(2024, 1, 15),
      purchaseValue: 85000.00,
      supplier: 'Dell Macedonia',
      categoryName: 'ИТ Опрема',
      locationName: 'Зграда А - Кабинет 201',
      employeeName: 'Марко Марковски',
    );
  }
//HTTP клиент кој верува само на нашиот сертификат
HttpClient _createSecureClient() {
  final client = HttpClient();

  // Во development — прифати сè (за тестирање)
  // Во production — замени со вистински fingerprint
  if (AppConfig.isMockAuth) {
    client.badCertificateCallback =
        (X509Certificate cert, String host, int port) => true;
  }

  return client;
}
}