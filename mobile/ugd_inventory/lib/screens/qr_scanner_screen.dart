// lib/screens/qr_scanner_screen.dart
// Екран за скенирање QR кодови при попис
// Нови функции:
//   - Фотографија при Damaged/Missing статус (image_picker)
//   - Офлајн индикатор
//   - Автоматска синхронизација при старт

import 'dart:io';
import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:image_picker/image_picker.dart';
import '../services/api_service.dart';
import '../services/database_service.dart';
import '../services/sync_service.dart';
import '../services/connectivity_service.dart';
import '../models/asset_model.dart';
import '../models/census_item_model.dart';

class QrScannerScreen extends StatefulWidget {
  final int censusId;
  const QrScannerScreen({super.key, required this.censusId});

  @override
  State<QrScannerScreen> createState() => _QrScannerScreenState();
}

class _QrScannerScreenState extends State<QrScannerScreen> {
  final ApiService _apiService = ApiService();
  final DatabaseService _dbService = DatabaseService();
  final SyncService _syncService = SyncService();
  final ConnectivityService _connectivity = ConnectivityService();
  final MobileScannerController _scannerController = MobileScannerController();

  bool _isProcessing = false;
  int _scannedCount = 0;
  int _pendingSyncCount = 0;
  bool _isOnline = true;

  @override
  void initState() {
    super.initState();
    _initConnectivity();
    _trySyncOnStart();
  }

  // Иницијализирај следење на конективност
  void _initConnectivity() {
    _isOnline = _connectivity.isOnline;
    _connectivity.onlineStatus.listen((online) {
      if (mounted) {
        setState(() => _isOnline = online);
        // При поврзување — автоматски синхронизирај
        if (online) _syncPending();
      }
    });
  }

  // При отворање на екранот — обиди се да синхронизираш
  Future<void> _trySyncOnStart() async {
    await _refreshPendingCount();
    if (_connectivity.isOnline) {
      await _syncPending();
    }
  }

  Future<void> _syncPending() async {
    final synced = await _syncService.syncPending();
    if (synced > 0 && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('✓ Синхронизирани $synced записи'),
          backgroundColor: const Color(0xFF10B981),
          duration: const Duration(seconds: 2),
        ),
      );
    }
    await _refreshPendingCount();
  }

  Future<void> _refreshPendingCount() async {
    final count = await _syncService.getPendingCount();
    if (mounted) setState(() => _pendingSyncCount = count);
  }

  @override
  void dispose() {
    _scannerController.dispose();
    super.dispose();
  }

  Future<void> _onQrDetected(BarcodeCapture capture) async {
    if (_isProcessing) return;
    final barcode = capture.barcodes.firstOrNull;
    if (barcode?.rawValue == null) return;
    // 
    debugPrint('>>> СКЕНИРАН QR: "${barcode!.rawValue}"');
    debugPrint('>>> QR FORMAT: ${barcode.format}');
    setState(() => _isProcessing = true);
    await _scannerController.stop();

    final asset = await _apiService.getAssetByQrCode(barcode!.rawValue!);

    if (mounted) {
      if (asset != null) {
        await _showConfirmDialog(asset);
      } else {
        _showErrorSnackbar('Средството не е пронајдено во системот');
      }
    }

    await _scannerController.start();
    if (mounted) setState(() => _isProcessing = false);
  }

  Future<void> _showConfirmDialog(AssetModel asset) async {
    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => _ConfirmStatusSheet(
        asset: asset,
        onConfirm: (status, notes, photoPath) =>
            _saveItem(asset, status, notes, photoPath),
      ),
    );
  }

  Future<void> _saveItem(
    AssetModel asset,
    String status,
    String? notes,
    String? photoPath,
  ) async {
    final item = CensusItemModel(
      censusId: widget.censusId,
      assetId: asset.id,
      assetName: asset.name,
      status: status,
      notes: notes,
      photoPath: photoPath,
      scannedAt: DateTime.now(),
      isSynced: false,
    );

    final localId = await _dbService.insertCensusItem(item);

    final success = await _apiService.submitCensusItem(
      censusId: widget.censusId,
      assetId: asset.id,
      status: status,
      notes: notes,
    );

    if (success) {
      await _dbService.markAsSynced(localId);
    }

    if (mounted) {
      setState(() => _scannedCount++);
      _showSuccessSnackbar(asset.name, status);
      await _refreshPendingCount();
    }
  }

  void _showSuccessSnackbar(String name, String status) {
    final color = status == 'Found'
        ? const Color(0xFF10B981)
        : status == 'Damaged'
            ? const Color(0xFFF59E0B)
            : const Color(0xFFEF4444);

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
      SnackBar(content: Text(message), backgroundColor: Colors.red),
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
          // Индикатор за несинхронизирани записи
          if (_pendingSyncCount > 0)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: GestureDetector(
                onTap: _syncPending,
                child: Chip(
                  label: Text(
                    '$_pendingSyncCount несинх.',
                    style: const TextStyle(fontSize: 11, color: Colors.white),
                  ),
                  backgroundColor: const Color(0xFFF59E0B),
                  padding: EdgeInsets.zero,
                ),
              ),
            ),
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
          // Камера
          MobileScanner(
            controller: _scannerController,
            onDetect: _onQrDetected,
          ),

          // Рамка за скенирање
          Center(
            child: Container(
              width: 250,
              height: 250,
              decoration: BoxDecoration(
                border: Border.all(color: Colors.white, width: 2),
                borderRadius: BorderRadius.circular(12),
              ),
            ),
          ),

          // ── Офлајн банер ──────────────────────────────────────
          if (!_isOnline)
            Positioned(
              top: 0,
              left: 0,
              right: 0,
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 8),
                color: const Color(0xFFF59E0B),
                child: const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.wifi_off, color: Colors.white, size: 16),
                    SizedBox(width: 8),
                    Text(
                      'Офлајн режим — записите се чуваат локално',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ),
            ),

          // Упатство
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

          // Loading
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
  final Function(String status, String? notes, String? photoPath) onConfirm;

  const _ConfirmStatusSheet({
    required this.asset,
    required this.onConfirm,
  });

  @override
  State<_ConfirmStatusSheet> createState() => _ConfirmStatusSheetState();
}

class _ConfirmStatusSheetState extends State<_ConfirmStatusSheet> {
  String _selectedStatus = 'Found';
  final _notesController = TextEditingController();
  String? _photoPath;
  bool _isCapturingPhoto = false;

  // Фотографијата е достапна само за Damaged и Missing
  bool get _needsPhoto =>
      _selectedStatus == 'Damaged' || _selectedStatus == 'Missing';

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  // Отвори камера за снимање фотографија
  Future<void> _capturePhoto() async {
    setState(() => _isCapturingPhoto = true);
    try {
      final picker = ImagePicker();
      final image = await picker.pickImage(
        source: ImageSource.camera,
        imageQuality: 70,      // Компресија за помала големина
        maxWidth: 1280,
        maxHeight: 960,
      );
      if (image != null && mounted) {
        setState(() => _photoPath = image.path);
      }
    } finally {
      if (mounted) setState(() => _isCapturingPhoto = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(
        left: 24,
        right: 24,
        top: 24,
        bottom: MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Drag handle
            Center(
              child: Container(
                width: 40,
                height: 4,
                margin: const EdgeInsets.only(bottom: 16),
                decoration: BoxDecoration(
                  color: Colors.grey[300],
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),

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
                  onTap: () => setState(() {
                    _selectedStatus = 'Found';
                    _photoPath = null; // Ресетирај фото при промена на статус
                  }),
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

            // ── Фотографија (само за Damaged и Missing) ──────────
            if (_needsPhoto) ...[
              const Text(
                'Фотографија (доказ за состојбата):',
                style: TextStyle(fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 8),

              if (_photoPath != null) ...[
                // Приказ на снимената фотографија
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Image.file(
                    File(_photoPath!),
                    height: 160,
                    width: double.infinity,
                    fit: BoxFit.cover,
                  ),
                ),
                const SizedBox(height: 8),
                // Копче за повторно снимање
                TextButton.icon(
                  onPressed: _capturePhoto,
                  icon: const Icon(Icons.camera_alt, size: 16),
                  label: const Text('Сними повторно'),
                  style: TextButton.styleFrom(
                    foregroundColor: const Color(0xFF1E40AF),
                  ),
                ),
              ] else ...[
                // Копче за снимање фотографија
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: _isCapturingPhoto ? null : _capturePhoto,
                    icon: _isCapturingPhoto
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : const Icon(Icons.camera_alt),
                    label: Text(
                      _isCapturingPhoto ? 'Отворање камера...' : 'Сними фотографија',
                    ),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: _selectedStatus == 'Damaged'
                          ? const Color(0xFFF59E0B)
                          : const Color(0xFFEF4444),
                      side: BorderSide(
                        color: _selectedStatus == 'Damaged'
                            ? const Color(0xFFF59E0B)
                            : const Color(0xFFEF4444),
                      ),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Препорачано за ${_selectedStatus == "Damaged" ? "оштетени" : "недостасувачки"} средства',
                  style: const TextStyle(fontSize: 11, color: Colors.grey),
                ),
              ],
              const SizedBox(height: 16),
            ],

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
                    _photoPath,
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF1E40AF),
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
                child: const Text('Потврди', style: TextStyle(fontSize: 16)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Копче за статус (непроменето) ─────────────────────────────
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
                color: isSelected ? Colors.white : color, size: 22),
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