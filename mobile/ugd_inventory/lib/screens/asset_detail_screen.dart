// lib/screens/asset_detail_screen.dart
//
// AssetDetailScreen прикажува детални информации за скенирано средство.
// Се отвора по скенирање на QR код, пред потврда на статус.
//
// Прима: AssetModel объект (веќе вчитан од ApiService)
// Прикажува: сите полиња на средството во читлив формат

import 'package:flutter/material.dart';
import '../models/asset_model.dart';
import '../widgets/status_badge.dart';

class AssetDetailScreen extends StatelessWidget {
  // Средството кое треба да се прикаже
  // final = не се менува по создавање на Widget
  final AssetModel asset;

  const AssetDetailScreen({super.key, required this.asset});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'Детали за средство',
          style: TextStyle(color: Colors.white),
        ),
        backgroundColor: const Color(0xFF1E40AF),
        // leading е иконата лево во AppBar (назад копче)
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context), // Назад
        ),
      ),
      backgroundColor: const Color(0xFFF8FAFC),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // ── Главна картичка со назив и статус ─────────────
            _buildHeaderCard(),

            const SizedBox(height: 16),

            // ── Детали (локација, категорија, итн.) ───────────
            _buildDetailsCard(),

            const SizedBox(height: 16),

            // ── Финансиски информации ──────────────────────────
            _buildFinancialCard(),
          ],
        ),
      ),
    );
  }

  // Главна картичка — назив и статус
  Widget _buildHeaderCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.06),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Ред со инвентарен број и статус значка
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                asset.inventoryNumber,
                style: const TextStyle(
                  fontSize: 13,
                  color: Color(0xFF64748B),
                  fontWeight: FontWeight.w500,
                ),
              ),
              // StatusBadge widget кој го направивме
              StatusBadge(status: asset.status),
            ],
          ),

          const SizedBox(height: 8),

          // Назив на средството — голем и болд
          Text(
            asset.name,
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.bold,
              color: Color(0xFF1E293B),
            ),
          ),

          // Опис (ако постои)
          if (asset.description != null) ...[
            const SizedBox(height: 6),
            Text(
              asset.description!,
              style: const TextStyle(
                fontSize: 14,
                color: Color(0xFF64748B),
              ),
            ),
          ],
        ],
      ),
    );
  }

  // Картичка со детали — локација, категорија, вработен
  Widget _buildDetailsCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.06),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Информации',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
              color: Color(0xFF1E293B),
            ),
          ),

          const SizedBox(height: 16),

          // Секој ред е Icon + Label + Вредност
          _buildInfoRow(
            icon: Icons.location_on_outlined,
            label: 'Локација',
            value: asset.locationName,
            color: const Color(0xFF0EA5E9),
          ),

          _buildInfoRow(
            icon: Icons.category_outlined,
            label: 'Категорија',
            value: asset.categoryName,
            color: const Color(0xFF8B5CF6),
          ),

          _buildInfoRow(
            icon: Icons.person_outlined,
            label: 'Задолжен на',
            // ?? = ако е null прикажи 'Незадолжено'
            value: asset.employeeName ?? 'Незадолжено',
            color: const Color(0xFF10B981),
          ),

          _buildInfoRow(
            icon: Icons.business_outlined,
            label: 'Добавувач',
            value: asset.supplier ?? 'Непознато',
            color: const Color(0xFFF59E0B),
          ),
        ],
      ),
    );
  }

  // Картичка со финансиски информации
  Widget _buildFinancialCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.06),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Финансии',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
              color: Color(0xFF1E293B),
            ),
          ),

          const SizedBox(height: 16),

          _buildInfoRow(
            icon: Icons.calendar_today_outlined,
            label: 'Датум на набавка',
            // dateFormatted е getter кој форматира DateTime во читлив String
            value: asset.dateFormatted,
            color: const Color(0xFF0EA5E9),
          ),

          _buildInfoRow(
            icon: Icons.attach_money_outlined,
            label: 'Набавна вредност',
            value: asset.purchaseValue != null
                ? '${asset.purchaseValue!.toStringAsFixed(2)} МКД'
                : 'Непознато',
            color: const Color(0xFF10B981),
          ),
        ],
      ),
    );
  }

  // Помошна функција — еден ред со икона, label и вредност
  Widget _buildInfoRow({
    required IconData icon,
    required String label,
    required String value,
    required Color color,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Row(
        children: [
          // Икона во кружен контејнер
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: color.withOpacity(0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Center(
              child: Icon(icon, color: color, size: 18),
            ),
          ),

          const SizedBox(width: 12),

          // Label и вредност во колона
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 11,
                    color: Color(0xFF94A3B8), // Светло сива
                    fontWeight: FontWeight.w500,
                  ),
                ),
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 14,
                    color: Color(0xFF1E293B),
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}