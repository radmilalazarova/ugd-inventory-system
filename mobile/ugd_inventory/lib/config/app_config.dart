// lib/config/app_config.dart
// Централна конфигурација — сите URL-ови и flags на едно место

class AppConfig {
  // Azure AD вредности
  static const String tenantId = '44e77a94-f072-4e8f-821a-fc2dc02cc65d';
  static const String clientId = 'c7e5997f-6f17-4626-93d5-8ac2d0ac0486';

  // 10.0.2.2 = localhost на твојот компјутер гледано од Android емулатор
  static const String apiBaseUrl = 'http://192.168.0.20:5167/api';

  // true = користи mock податоци (без вистински API)
  // false = поврзи се со вистинскиот .NET backend
  static const bool isMockAuth = false;
}