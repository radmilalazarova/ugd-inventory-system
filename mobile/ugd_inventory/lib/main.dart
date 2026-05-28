// lib/main.dart
// Ажурирано: онбординг проверка при прво стартување

import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:firebase_core/firebase_core.dart';
import 'services/auth_service.dart';
import 'services/notification_service.dart';
import 'services/connectivity_service.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';
import 'screens/onboarding_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Иницијализирај Firebase
  try {
    await Firebase.initializeApp();
    debugPrint('✅ Firebase иницијализиран успешно');
    await NotificationService().initialize();
    debugPrint('✅ NotificationService иницијализиран');
  } catch (e) {
    debugPrint('❌ Firebase грешка: $e');
  }

  // Иницијализирај следење на конективност
  await ConnectivityService().initialize();

  runApp(const UGDInventoryApp());
}

class UGDInventoryApp extends StatelessWidget {
  const UGDInventoryApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'УГД Инвентар',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF1E40AF),
          brightness: Brightness.light,
        ),
        useMaterial3: true,
        fontFamily: 'Roboto',
      ),
      home: const AppRouter(),
    );
  }
}

class AppRouter extends StatefulWidget {
  const AppRouter({super.key});

  @override
  State<AppRouter> createState() => _AppRouterState();
}

class _AppRouterState extends State<AppRouter> {
  final AuthService _authService = AuthService();
  final _storage = const FlutterSecureStorage();

  bool _isAuthenticated = false;
  bool _isLoading = true;
  bool _showOnboarding = false;

  @override
  void initState() {
    super.initState();
    _checkStartup();
  }

  Future<void> _checkStartup() async {
    // Провери дали онбордингот е веќе завршен
    final onboardingDone = await _storage.read(key: 'onboarding_done');
    final authenticated = await _authService.isAuthenticated();

    if (mounted) {
      setState(() {
        _showOnboarding = onboardingDone == null; // null = прво стартување
        _isAuthenticated = authenticated;
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    // Splash екран
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: Color(0xFF1E40AF),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.inventory_2_outlined, size: 72, color: Colors.white),
              SizedBox(height: 24),
              CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
            ],
          ),
        ),
      );
    }

    // Прво стартување → Онбординг
    if (_showOnboarding) {
      return OnboardingScreen(
        onFinished: () => setState(() => _showOnboarding = false),
      );
    }

    // Логиран → HomeScreen
    if (_isAuthenticated) {
      return HomeScreen(
        onLogout: () => setState(() => _isAuthenticated = false),
      );
    }

    // Не логиран → LoginScreen
    return LoginScreen(
      onLoginSuccess: () => setState(() => _isAuthenticated = true),
    );
  }
}