// lib/models/asset_model.dart
// Dart верзија на AssetDto од backend-от
// Мора да се совпаѓа со JSON структурата која ја враќа .NET API

class AssetModel {
  final int id;
  final String inventoryNumber;
  final String name;
  final String? description;
  final String qrCode;        // Base64 QR код слика
  final String status;        // "New", "Active", "Damaged", "WriteOff"
  final DateTime purchaseDate;
  final double? purchaseValue;
  final String? supplier;
  final String categoryName;
  final String locationName;
  final String? employeeName;

  AssetModel({
    required this.id,
    required this.inventoryNumber,
    required this.name,
    this.description,
    required this.qrCode,
    required this.status,
    required this.purchaseDate,
    this.purchaseValue,
    this.supplier,
    required this.categoryName,
    required this.locationName,
    this.employeeName,
  });

  // Конвертирај од JSON (одговор од API) во AssetModel објект
  factory AssetModel.fromJson(Map<String, dynamic> json) {
    return AssetModel(
      id: json['id'],
      inventoryNumber: json['inventoryNumber'] ?? '',
      name: json['name'] ?? '',
      description: json['description'],
      qrCode: json['qrCode'] ?? '',
      status: json['status'] ?? '',
      purchaseDate: DateTime.parse(json['purchaseDate']),
      purchaseValue: json['purchaseValue']?.toDouble(),
      supplier: json['supplier'],
      categoryName: json['categoryName'] ?? '',
      locationName: json['locationName'] ?? '',
      employeeName: json['employeeName'],
    );
  }

  // Конвертирај во JSON (за испраќање кон API)
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'inventoryNumber': inventoryNumber,
      'name': name,
      'description': description,
      'qrCode': qrCode,
      'status': status,
      'purchaseDate': purchaseDate.toIso8601String(),
      'purchaseValue': purchaseValue,
      'supplier': supplier,
      'categoryName': categoryName,
      'locationName': locationName,
      'employeeName': employeeName,
    };
  }
  // Форматира DateTime во читлив string: "15.01.2024"
  String get dateFormatted {
  return '${purchaseDate.day.toString().padLeft(2, '0')}.'
         '${purchaseDate.month.toString().padLeft(2, '0')}.'
         '${purchaseDate.year}';
}
}