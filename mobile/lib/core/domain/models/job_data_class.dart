import '../validation/validation_exception.dart';

/// Dataclass de Vaga com getters e setters validadores
class JobDataClass {
  int? _id;
  late String _name;
  late String _type;
  late String _disabilityType;
  late String _workModel;
  late String _salaryRange;
  late String _location;
  late String _address;
  double? _latitude;
  double? _longitude;
  late String _fullDescription;
  DateTime? _startDate;
  DateTime? _expirationDate;
  late int _companyId;
  String? _companyName;
  List<String> _requirements = [];
  List<String> _benefits = [];
  List<String> _accessibilityBadges = [];

  JobDataClass({
    int? id,
    required String name,
    required String type,
    required String disabilityType,
    required String workModel,
    required String salaryRange,
    required String location,
    required String address,
    double? latitude,
    double? longitude,
    required String fullDescription,
    DateTime? startDate,
    DateTime? expirationDate,
    required int companyId,
    String? companyName,
    List<String>? requirements,
    List<String>? benefits,
    List<String>? accessibilityBadges,
  }) {
    if (id != null) this.id = id;
    this.name = name;
    this.type = type;
    this.disabilityType = disabilityType;
    this.workModel = workModel;
    this.salaryRange = salaryRange;
    this.location = location;
    this.address = address;
    if (latitude != null) this.latitude = latitude;
    if (longitude != null) this.longitude = longitude;
    this.fullDescription = fullDescription;
    this.startDate = startDate;
    this.expirationDate = expirationDate;
    this.companyId = companyId;
    if (companyName != null) _companyName = companyName;
    if (requirements != null) this.requirements = requirements;
    if (benefits != null) this.benefits = benefits;
    if (accessibilityBadges != null) this.accessibilityBadges = accessibilityBadges;
  }

  int? get id => _id;
  set id(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('id', 'O ID da vaga deve ser positivo.');
    }
    _id = value;
  }

  String get name => _name;
  set name(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('name', 'O título da vaga é obrigatório.');
    }
    if (trimmed.length < 2 || trimmed.length > 100) {
      throw const ValidationException('name', 'O título da vaga deve ter entre 2 e 100 caracteres.');
    }
    _name = trimmed;
  }

  String get type => _type;
  set type(String value) {
    final trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      throw const ValidationException('type', 'O tipo de contratação deve ter entre 2 e 50 caracteres.');
    }
    _type = trimmed;
  }

  String get disabilityType => _disabilityType;
  set disabilityType(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('disabilityType', 'O tipo de deficiência ou inclusão é obrigatório.');
    }
    _disabilityType = trimmed;
  }

  String get workModel => _workModel;
  set workModel(String value) {
    const valid = ['Presencial', 'Híbrido', 'Remoto', 'hibrido', 'remoto', 'presencial'];
    if (!valid.contains(value)) {
      throw const ValidationException(
        'workModel',
        "A modalidade de trabalho deve ser 'Presencial', 'Híbrido' ou 'Remoto'.",
      );
    }
    _workModel = value;
  }

  String get salaryRange => _salaryRange;
  set salaryRange(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('salaryRange', 'A faixa salarial é obrigatória.');
    }
    _salaryRange = trimmed;
  }

  String get location => _location;
  set location(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('location', 'A localização da vaga é obrigatória.');
    }
    _location = trimmed;
  }

  String get address => _address;
  set address(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('address', 'O endereço completo é obrigatório.');
    }
    _address = trimmed;
  }

  double? get latitude => _latitude;
  set latitude(double? value) {
    if (value != null && (value < -90.0 || value > 90.0)) {
      throw const ValidationException('latitude', 'A latitude deve estar entre -90.0 e 90.0.');
    }
    _latitude = value;
  }

  double? get longitude => _longitude;
  set longitude(double? value) {
    if (value != null && (value < -180.0 || value > 180.0)) {
      throw const ValidationException('longitude', 'A longitude deve estar entre -180.0 e 180.0.');
    }
    _longitude = value;
  }

  String get fullDescription => _fullDescription;
  set fullDescription(String value) {
    final trimmed = value.trim();
    if (trimmed.length < 10 || trimmed.length > 4000) {
      throw const ValidationException('fullDescription', 'A descrição deve ter entre 10 e 4000 caracteres.');
    }
    _fullDescription = trimmed;
  }

  DateTime? get startDate => _startDate;
  set startDate(DateTime? value) {
    if (value != null && _expirationDate != null && value.isAfter(_expirationDate!)) {
      throw const ValidationException('startDate', 'A data de início não pode ser posterior à expiração.');
    }
    _startDate = value;
  }

  DateTime? get expirationDate => _expirationDate;
  set expirationDate(DateTime? value) {
    if (value != null && _startDate != null && value.isBefore(_startDate!)) {
      throw const ValidationException('expirationDate', 'Data de expiração não pode ser anterior ao início.');
    }
    _expirationDate = value;
  }

  int get companyId => _companyId;
  set companyId(int value) {
    if (value <= 0) {
      throw const ValidationException('companyId', 'O ID da empresa deve ser positivo.');
    }
    _companyId = value;
  }

  String? get companyName => _companyName;

  List<String> get requirements => List.unmodifiable(_requirements);
  set requirements(List<String> value) {
    _requirements = value.map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
  }

  List<String> get benefits => List.unmodifiable(_benefits);
  set benefits(List<String> value) {
    _benefits = value.map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
  }

  List<String> get accessibilityBadges => List.unmodifiable(_accessibilityBadges);
  set accessibilityBadges(List<String> value) {
    _accessibilityBadges = value.map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
  }

  Map<String, dynamic> toJson() => {
    if (_id != null) 'id': _id,
    'name': _name,
    'type': _type,
    'disabilityType': _disabilityType,
    'workModel': _workModel,
    'salaryRange': _salaryRange,
    'location': _location,
    'address': _address,
    if (_latitude != null) 'latitude': _latitude,
    if (_longitude != null) 'longitude': _longitude,
    'fullDescription': _fullDescription,
    if (_startDate != null) 'startDate': _startDate!.toIso8601String().split('T').first,
    if (_expirationDate != null) 'expirationDate': _expirationDate!.toIso8601String().split('T').first,
    'companyId': _companyId,
    if (_companyName != null) 'companyName': _companyName,
    'requirements': _requirements,
    'benefits': _benefits,
    'accessibilityBadges': _accessibilityBadges,
  };
}
