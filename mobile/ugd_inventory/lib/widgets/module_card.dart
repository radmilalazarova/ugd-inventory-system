// lib/widgets/module_card.dart
//
// ModuleCard е картичка за еден модул на Home екранот.
// Прима: икона, наслов, опис, боја, и функција за клик.
//
// Употреба:
// ModuleCard(
//   icon: Icons.qr_code_scanner,
//   title: 'Попис',
//   subtitle: 'Скенирај QR код',
//   color: Colors.blue,
//   onTap: () { ... },
// )

import 'package:flutter/material.dart';

class ModuleCard extends StatelessWidget {
  // Сите параметри се final — не се менуваат по создавање
  final IconData icon;      // Иконата (Icons.qr_code_scanner, итн.)
  final String title;       // Главен наслов
  final String subtitle;    // Опис под насловот
  final Color color;        // Боја на иконата и акцент бојата
  final VoidCallback onTap; // Функција која се повикува при клик
                            // VoidCallback = функција без параметри и без return

  const ModuleCard({
    super.key,
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    // InkWell додава ripple ефект при клик (материјал дизајн)
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          // Сенка за длабочина
          boxShadow: [
            BoxShadow(
              color: color.withOpacity(0.15), // Полупrozirна сенка со бојата на картичката
              blurRadius: 12,
              offset: const Offset(0, 4), // Сенката е 4px надолу
            ),
          ],
          // Тенка граница во бојата на картичката
          border: Border.all(
            color: color.withOpacity(0.2),
            width: 1,
          ),
        ),
        child: Column(
          // CrossAxisAlignment.start = порамни лево
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Кружен контејнер за иконата
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                // Светла верзија на бојата за позадина на иконата
                color: color.withOpacity(0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              // Center го центрира детето внатре
              child: Center(
                child: Icon(
                  icon,
                  color: color,
                  size: 26,
                ),
              ),
            ),

            // Простор меѓу иконата и текстот
            const SizedBox(height: 12),

            // Наслов
            Text(
              title,
              style: const TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.bold,
                color: Color(0xFF1E293B), // Темно сива — речиси црна
              ),
            ),

            // Мал простор
            const SizedBox(height: 4),

            // Подтекст
            Text(
              subtitle,
              style: const TextStyle(
                fontSize: 12,
                color: Color(0xFF94A3B8), // Светло сива
              ),
            ),
          ],
        ),
      ),
    );
  }
}