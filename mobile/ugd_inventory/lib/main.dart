// lib/main.dart
// Влезна точка на апликацијата.
// AppRouter одлучува кој екран да го прикаже врз основа
// на тоа дали корисникот е логиран или не.

import 'package:flutter/material.dart';
import 'services/auth_service.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';
import 'package:firebase_core/firebase_core.dart';       
import 'services/notification_service.dart';             

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Обиди се да иницијализираш Firebase
  try {
    await Firebase.initializeApp();
    debugPrint('✅ Firebase иницијализиран успешно');
    await NotificationService().initialize();
    debugPrint('✅ NotificationService иницијализиран');
  } catch (e) {
    // Прикажи ја грешката за да знаеме što се случува
    debugPrint('❌ Firebase грешка: $e');
  }

  runApp(const UGDInventoryApp());
}

class UGDInventoryApp extends StatelessWidget {
  const UGDInventoryApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'УГД Инвентар',

      // Скриј го "DEBUG" банерот горе десно
      debugShowCheckedModeBanner: false,

      // Тема на апликацијата — УГД сина боја
      theme: ThemeData(
    colorScheme: ColorScheme.fromSeed(
    seedColor: const Color(0xFF1E40AF),
    brightness: Brightness.light,
    ),
    useMaterial3: true,
    fontFamily: 'Roboto',
    ),

      // AppRouter е почетниот екран
      // Тој одлучува: Login или Home
      home: const AppRouter(),
    );
  }
}

// AppRouter — проверува дали корисникот е логиран
// и прикажува соодветен екран
class AppRouter extends StatefulWidget {
  const AppRouter({super.key});

  @override
  State<AppRouter> createState() => _AppRouterState();
}

class _AppRouterState extends State<AppRouter> {
  final AuthService _authService = AuthService();

  // Дали корисникот е логиран — почнува со false
  bool _isAuthenticated = false;

  // Дали проверката е завршена — додека чекаме, прикажи loading
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _checkAuth(); // Провери при старт на апликацијата
  }

  // Провери дали има зачуван корисник (tokenот е во SecureStorage)
  Future<void> _checkAuth() async {
    // isAuthenticated() чита од flutter_secure_storage
    // Ако постои зачуван корисник → true, инаку → false
    final authenticated = await _authService.isAuthenticated();

    if (mounted) {
      setState(() {
        _isAuthenticated = authenticated;
        _isLoading = false; // Завршивме со проверката
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    // Додека проверуваме auth состојбата — прикажи loading екран
    if (_isLoading) {
      return const Scaffold(
        backgroundColor: Color(0xFF1E40AF),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Белa икона за splash екран
              Icon(
                Icons.inventory_2_outlined,
                size: 72,
                color: Colors.white,
              ),
              SizedBox(height: 24),
              // Бел loading spinner
              CircularProgressIndicator(
                color: Colors.white,
                strokeWidth: 2,
              ),
            ],
          ),
        ),
      );
    }

    // По завршување на проверката:

    // Ако е логиран → прикажи HomeScreen
    if (_isAuthenticated) {
      return HomeScreen(
        // onLogout: кога HomeScreen го повика ова,
        // setState го ажурира _isAuthenticated → false
        // и AppRouter автоматски прикажува LoginScreen
        onLogout: () => setState(() => _isAuthenticated = false),
      );
    }

    // Ако не е логиран → прикажи LoginScreen
    return LoginScreen(
      // onLoginSuccess: кога LoginScreen го повика ова,
      // setState го ажурира _isAuthenticated → true
      // и AppRouter автоматски прикажува HomeScreen
      onLoginSuccess: () => setState(() => _isAuthenticated = true),
    );
  }
}