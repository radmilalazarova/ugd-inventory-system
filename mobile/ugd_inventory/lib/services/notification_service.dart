// lib/services/notification_service.dart
//
// Сервис за управување со push нотификации преку Firebase FCM.
//
// Три типа на нотификации:
// 1. Foreground  — апликацијата е отворена, нотификацијата се прикажува внатре
// 2. Background  — апликацијата е минимизирана, нотификацијата се прикажува во системот
// 3. Terminated  — апликацијата е затворена, нотификацијата ја буди апликацијата
//
// Workflow:
// Firebase (сервер) → FCM → Android уред → notification_service.dart → UI

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

// Background handler — мора да биде top-level функција (не во класа)
// Се повикува кога апликацијата е затворена и пристига нотификација
@pragma('vm:entry-point')
Future<void> firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  // Само логирај — не можеме да ажурираме UI бидејќи апликацијата не работи
  debugPrint('FCM Background: ${message.notification?.title}');
}

class NotificationService {
  // Singleton — само една инстанца
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  // Firebase Messaging инстанца
  final FirebaseMessaging _messaging = FirebaseMessaging.instance;

  // За безбедно чување на FCM токенот
  final _storage = const FlutterSecureStorage();

  // Клуч за чување на FCM токенот
  static const String _fcmTokenKey = 'fcm_token';

  // Иницијализација — се повикува еднаш при старт на апликацијата
  Future<void> initialize() async {
  try {
    debugPrint('🔔 NotificationService: почнува иницијализација...');

    // Провери дали веќе имаме токен зачуван
    // Ако имаме — дозволата веќе е одобрена, прескокни requestPermission
    final existingToken = await _storage.read(key: _fcmTokenKey);
    
    NotificationSettings settings;
    
    if (existingToken != null) {
      // Веќе имаме токен — само провери го тековниот статус без да барамe повторно
      settings = await _messaging.getNotificationSettings();
      debugPrint('🔔 FCM: Постоечки токен пронајден, прескокнувам requestPermission');
    } else {
      // Прв пат — побарај дозвола
      settings = await _messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
      );
    }

    debugPrint('🔔 FCM статус: ${settings.authorizationStatus}');

    if (settings.authorizationStatus == AuthorizationStatus.authorized ||
        settings.authorizationStatus == AuthorizationStatus.provisional) {

      debugPrint('🔔 FCM: Дозволата е одобрена — земам токен...');
      await _refreshToken();

      _messaging.onTokenRefresh.listen((newToken) async {
        debugPrint('🔔 FCM: Токенот се смени');
        await _storage.write(key: _fcmTokenKey, value: newToken);
        await _sendTokenToServer(newToken);
      });

      FirebaseMessaging.onBackgroundMessage(
        firebaseMessagingBackgroundHandler,
      );

      FirebaseMessaging.onMessage.listen(_handleForegroundMessage);
      FirebaseMessaging.onMessageOpenedApp.listen(_handleNotificationTap);

      final initialMessage = await _messaging.getInitialMessage();
      if (initialMessage != null) {
        _handleNotificationTap(initialMessage);
      }

      debugPrint('✅ NotificationService иницијализиран успешно');

    } else {
      debugPrint('❌ FCM: Дозволата е одбиена');
    }
  } catch (e) {
    debugPrint('❌ NotificationService грешка: $e');
  }
}

  // Земи и зачувај го FCM токенот
  Future<void> _refreshToken() async {
    final token = await _messaging.getToken();
    if (token != null) {
      debugPrint('FCM Token: $token');
      await _storage.write(key: _fcmTokenKey, value: token);
      await _sendTokenToServer(token);
    }
  }

  // Земи го зачуваниот FCM токен
  Future<String?> getToken() async {
    return await _storage.read(key: _fcmTokenKey);
  }

  // Испрати го токенот до .NET backend
  // Backend го зачувува за да може да испраќа нотификации до овој уред
  Future<void> _sendTokenToServer(String token) async {
    // TODO: HTTP POST до /api/notifications/register-device
    // Ова ќе го имплементираме кога Azure AD ќе биде одобрен
    debugPrint('FCM: Токенот треба да се испрати до серверот: $token');
  }

  // Обработка на foreground нотификација
  // Апликацијата е отворена — прикажи SnackBar наместо системска нотификација
  void _handleForegroundMessage(RemoteMessage message) {
    debugPrint('FCM Foreground: ${message.notification?.title}');

    // Нотификацијата ја зачувуваме за да може UI да ја прикаже
    // Во продукција ова ќе оди преку State Management (Provider/Riverpod)
    _lastNotification = message;
  }

  // Обработка на клик на нотификација
  void _handleNotificationTap(RemoteMessage message) {
    debugPrint('FCM Tap: ${message.data}');

    // Врз основа на data payload — навигирај до соодветен екран
    // Пример: { "type": "census", "censusId": "5" } → отвори Census екран
    final type = message.data['type'];
    switch (type) {
      case 'census':
        // TODO: навигирај до Census екран
        debugPrint('FCM: Навигирај до попис ${message.data['censusId']}');
        break;
      case 'transfer':
        // TODO: навигирај до Transfer екран
        debugPrint('FCM: Навигирај до пренос ${message.data['assetId']}');
        break;
      default:
        debugPrint('FCM: Непознат тип на нотификација');
    }
  }

  // Последна примена нотификација — за приказ во UI
  RemoteMessage? _lastNotification;
  RemoteMessage? get lastNotification => _lastNotification;
}