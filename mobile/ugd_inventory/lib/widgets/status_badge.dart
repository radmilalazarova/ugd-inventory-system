// lib/widgets/status_badge.dart
//
// StatusBadge е мал повеќекратно употреблив widget за приказ на статус.
// Наместо да го пишуваме истиот Container+Text секаде,
// го правиме еднаш и го повикуваме насекаде.
//
// Употреба: StatusBadge(status: "Active")
//           StatusBadge(status: "Damaged")

import 'package:flutter/material.dart';

class StatusBadge extends StatelessWidget {
  // status е единственото поле — доаѓа од AssetModel.status
  final String status;

  const StatusBadge({
    super.key,
    required this.status,
  });

  // Врати боја според статусот
  // Ова е switch expression (Dart 3.0+) — покомпактно од if/else
  Color get _backgroundColor => switch (status) {
    'Active'   => const Color(0xFFDCFCE7), // Светло зелена
    'New'      => const Color(0xFFDBEAFE), // Светло сина
    'Damaged'  => const Color(0xFFFEF9C3), // Светло жолта
    'WriteOff' => const Color(0xFFFFE4E6), // Светло црвена
    _          => const Color(0xFFF1F5F9), // Сива за непознат статус
  };

  // Врати боја на текстот — потемна верзија на позадината
  Color get _textColor => switch (status) {
    'Active'   => const Color(0xFF16A34A), // Темно зелена
    'New'      => const Color(0xFF1D4ED8), // Темно сина
    'Damaged'  => const Color(0xFFCA8A04), // Темно жолта
    'WriteOff' => const Color(0xFFDC2626), // Темно црвена
    _          => const Color(0xFF64748B), // Темно сива
  };

  // Преведи го статусот на македонски за приказ
  String get _label => switch (status) {
    'Active'   => 'Активно',
    'New'      => 'Ново',
    'Damaged'  => 'Оштетено',
    'WriteOff' => 'Отпишано',
    _          => status, // Ако не го знаеме — прикажи го оригиналот
  };

  @override
  Widget build(BuildContext context) {
    return Container(
      // Padding: простор внатре во контејнерот
      padding: const EdgeInsets.symmetric(
        horizontal: 10, // Лево и десно
        vertical: 4,    // Горе и долу
      ),
      decoration: BoxDecoration(
        color: _backgroundColor,
        // circular(999) = целосно заоблени агли (pill форма)
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        _label,
        style: TextStyle(
          color: _textColor,
          fontSize: 12,
          fontWeight: FontWeight.w600, // Semi-bold
        ),
      ),
    );
  }
}