// lib/screens/qr_scanner_screen.dart
// Екран за скенирање QR кодови при попис
// Камерата скенира → се наоѓа средствотo → корисникот потврдува статус

import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../services/api_service.dart';
import '../models/asset_model.dart';
import '../models/census_item_model.dart';
import '../services/database_service.dart';

class QrScannerScreen extends StatefulWidget {
  final int censusId; // ID на активниот попис

  const QrScannerScreen({super.key, required this.censusId});

  @override
  State<QrScannerScreen> createState() => _QrScannerScreenState();
}

class _QrScannerScreenState extends State<QrScannerScreen> {
  final ApiService _apiService = ApiService();
  final DatabaseService _dbService = DatabaseService();
  final MobileScannerController _scannerController = MobileScannerController();

  bool _isProcessing = false; // Спречи повеќекратно скенирање
  AssetModel? _scannedAsset; // Пронајденото средство
  int _scannedCount = 0;     // Бројач на скенирани средства

  @override
  void dispose() {
    _scannerController.dispose();
    super.dispose();
  }

  // Повикана при секое успешно скенирање
  Future<void> _onQrDetected(BarcodeCapture capture) async {
    // Ако веќе обработуваме — игнорирај
    if (_isProcessing) return;

    final barcode = capture.barcodes.firstOrNull;
    if (barcode?.rawValue == null) return;

    setState(() => _isProcessing = true);

    // Паузирај ја камерата додека обработуваме
    await _scannerController.stop();

    // Побарај го средството од API (или mock)
    final asset = await _apiService.getAssetByQrCode(barcode!.rawValue!);

    if (mounted) {
      setState(() => _scannedAsset = asset);

      if (asset != null) {
        // Прикажи dialog за потврда на статус
        await _showConfirmDialog(asset);
      } else {
        // QR кодот не е пронајден во системот
        _showErrorSnackbar('Средството не е пронајдено во системот');
      }
    }

    // Продолжи со скенирање
    await _scannerController.start();
    if (mounted) setState(() => _isProcessing = false);
  }

  // Dialog за избор на статус на средството
  Future<void> _showConfirmDialog(AssetModel asset) async {
    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => _ConfirmStatusSheet(
        asset: asset,
        onConfirm: (status, notes) => _saveItem(asset, status, notes),
      ),
    );
  }

  // Зачувај го записот локално и обиди се да го испратиш на сервер
  Future<void> _saveItem(AssetModel asset, String status, String? notes) async {
    final item = CensusItemModel(
      censusId: widget.censusId,
      assetId: asset.id,
      assetName: asset.name,
      status: status,
      notes: notes,
      scannedAt: DateTime.now(),
      isSynced: false, // Почнува како несинхронизиран
    );

    // Секогаш прво зачувај локално (offline поддршка)
    final localId = await _dbService.insertCensusItem(item);

    // Потоа обиди се да испратиш на сервер
    final success = await _apiService.submitCensusItem(
      censusId: widget.censusId,
      assetId: asset.id,
      status: status,
      notes: notes,
    );

    if (success) {
      // Означи го како синхронизиран
      await _dbService.markAsSynced(localId);
    }
    // Ако не успеа — останува во SQLite за подоцна

    if (mounted) {
      setState(() => _scannedCount++);
      _showSuccessSnackbar(asset.name, status);
    }
  }

  void _showSuccessSnackbar(String name, String status) {
    final color = status == 'Found'
        ? const Color(0xFF10B981)   // Зелена за констатирано
        : status == 'Damaged'
            ? const Color(0xFFF59E0B) // Жолта за оштетено
            : const Color(0xFFEF4444); // Црвена за недостасува

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('✓ $name — $status'),
        backgroundColor: color,
        duration: const Duration(seconds: 2),
      ),
    );
  }

  void _showErrorSnackbar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: const Text('Скенирај QR код'),
        backgroundColor: const Color(0xFF1E40AF),
        foregroundColor: Colors.white,
        actions: [
          // Бројач на скенирани средства
          Center(
            child: Padding(
              padding: const EdgeInsets.only(right: 16),
              child: Text(
                'Скенирани: $_scannedCount',
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ),
        ],
      ),
      body: Stack(
        children: [
          // Камера за скенирање
          MobileScanner(
            controller: _scannerController,
            onDetect: _onQrDetected,
          ),

          // Рамка за скенирање (визуелен водич)
          Center(
            child: Container(
              width: 250,
              height: 250,
              decoration: BoxDecoration(
                border: Border.all(
                  color: Colors.white,
                  width: 2,
                ),
                borderRadius: BorderRadius.circular(12),
              ),
            ),
          ),

          // Упатство за корисникот
          Positioned(
            bottom: 40,
            left: 0,
            right: 0,
            child: Text(
              'Насочи ја камерата кон QR кодот',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: Colors.white.withOpacity(0.8),
                fontSize: 16,
              ),
            ),
          ),

          // Loading индикатор при обработка
          if (_isProcessing)
            Container(
              color: Colors.black54,
              child: const Center(
                child: CircularProgressIndicator(color: Colors.white),
              ),
            ),
        ],
      ),
    );
  }
}

// ── Bottom Sheet за потврда на статус ──────────────────────────

class _ConfirmStatusSheet extends StatefulWidget {
  final AssetModel asset;
  final Function(String status, String? notes) onConfirm;

  const _ConfirmStatusSheet({
    required this.asset,
    required this.onConfirm,
  });

  @override
  State<_ConfirmStatusSheet> createState() => _ConfirmStatusSheetState();
}

class _ConfirmStatusSheetState extends State<_ConfirmStatusSheet> {
  String _selectedStatus = 'Found'; // Стандардно: Констатирано
  final _notesController = TextEditingController();

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        left: 24,
        right: 24,
        top: 24,
        // Подигни ги содржината над тастатурата
        bottom: MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Наслов
          Text(
            widget.asset.name,
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            widget.asset.inventoryNumber,
            style: const TextStyle(color: Colors.grey),
          ),
          Text(
            '${widget.asset.locationName} • ${widget.asset.categoryName}',
            style: const TextStyle(color: Colors.grey, fontSize: 13),
          ),
          const SizedBox(height: 20),

          // Копчиња за статус
          const Text(
            'Состојба на средството:',
            style: TextStyle(fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              _StatusButton(
                label: 'Констатирано',
                value: 'Found',
                icon: Icons.check_circle,
                color: const Color(0xFF10B981),
                isSelected: _selectedStatus == 'Found',
                onTap: () => setState(() => _selectedStatus = 'Found'),
              ),
              const SizedBox(width: 8),
              _StatusButton(
                label: 'Оштетено',
                value: 'Damaged',
                icon: Icons.warning,
                color: const Color(0xFFF59E0B),
                isSelected: _selectedStatus == 'Damaged',
                onTap: () => setState(() => _selectedStatus = 'Damaged'),
              ),
              const SizedBox(width: 8),
              _StatusButton(
                label: 'Недостасува',
                value: 'Missing',
                icon: Icons.cancel,
                color: const Color(0xFFEF4444),
                isSelected: _selectedStatus == 'Missing',
                onTap: () => setState(() => _selectedStatus = 'Missing'),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Поле за коментар
          TextField(
            controller: _notesController,
            decoration: const InputDecoration(
              labelText: 'Коментар (опционален)',
              border: OutlineInputBorder(),
              hintText: 'Опиши ја состојбата...',
            ),
            maxLines: 2,
          ),
          const SizedBox(height: 16),

          // Потврди копче
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: () {
                Navigator.pop(context);
                widget.onConfirm(
                  _selectedStatus,
                  _notesController.text.isEmpty
                      ? null
                      : _notesController.text,
                );
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF1E40AF),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
              ),
              child: const Text(
                'Потврди',
                style: TextStyle(fontSize: 16),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// Копче за избор на статус
class _StatusButton extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  final Color color;
  final bool isSelected;
  final VoidCallback onTap;

  const _StatusButton({
    required this.label,
    required this.value,
    required this.icon,
    required this.color,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: isSelected ? color : color.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: color),
          ),
          child: Column(
            children: [
              Icon(icon,
                color: isSelected ? Colors.white : color,
                size: 22,
              ),
              const SizedBox(height: 4),
              Text(
                label,
                style: TextStyle(
                  color: isSelected ? Colors.white : color,
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                ),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
