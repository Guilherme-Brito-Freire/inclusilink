import '../validation/validation_exception.dart';
import '../validation/validation_rules.dart';

/// Dataclass de Empresa com validação rigorosa de CNPJ e dados cadastrais
class CompanyDataClass {
  int? _id;
  late String _name;
  late String _cnpj;
  late String _email;

  CompanyDataClass({
    int? id,
    required String name,
    required String cnpj,
    required String email,
  }) {
    if (id != null) this.id = id;
    this.name = name;
    this.cnpj = cnpj;
    this.email = email;
  }

  int? get id => _id;
  set id(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('id', 'O ID da empresa deve ser positivo.');
    }
    _id = value;
  }

  String get name => _name;
  set name(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('name', 'O nome da empresa é obrigatório.');
    }
    if (trimmed.length < 2 || trimmed.length > 100) {
      throw const ValidationException('name', 'O nome da empresa deve ter entre 2 e 100 caracteres.');
    }
    _name = trimmed;
  }

  String get cnpj => _cnpj;
  set cnpj(String value) {
    final clean = value.replaceAll(RegExp(r'[./-]'), '').toUpperCase();
    if (!ValidationRules.isValidCnpj(clean)) {
      throw const ValidationException('cnpj', 'O CNPJ informado é inválido.');
    }
    _cnpj = clean;
  }

  String get email => _email;
  set email(String value) {
    final trimmed = value.trim();
    if (!ValidationRules.isValidEmail(trimmed)) {
      throw const ValidationException('email', 'Formato de e-mail corporativo inválido.');
    }
    _email = trimmed;
  }

  Map<String, dynamic> toJson() => {
    if (_id != null) 'id': _id,
    'name': _name,
    'cnpj': _cnpj,
    'email': _email,
  };
}
