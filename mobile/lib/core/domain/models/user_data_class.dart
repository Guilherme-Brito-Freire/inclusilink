import '../validation/validation_exception.dart';
import '../validation/validation_rules.dart';

/// Dataclass de Usuário com validação rígida via getters e setters
class UserDataClass {
  int? _id;
  late String _username;
  late String _email;
  String? _password;
  String? _cpf;
  String _role = 'ROLE_CUSTOMER';
  int? _companyId;
  String? _cv;

  UserDataClass({
    int? id,
    required String username,
    required String email,
    String? password,
    String? cpf,
    String role = 'ROLE_CUSTOMER',
    int? companyId,
    String? cv,
  }) {
    if (id != null) this.id = id;
    this.username = username;
    this.email = email;
    if (password != null) this.password = password;
    if (cpf != null) this.cpf = cpf;
    this.role = role;
    if (companyId != null) this.companyId = companyId;
    if (cv != null) this.cv = cv;
  }

  int? get id => _id;
  set id(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('id', 'O ID do usuário deve ser um número positivo.');
    }
    _id = value;
  }

  String get username => _username;
  set username(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('username', 'O nome de usuário não pode ficar em branco.');
    }
    if (trimmed.length < 3 || trimmed.length > 50) {
      throw const ValidationException('username', 'O nome de usuário deve ter entre 3 e 50 caracteres.');
    }
    _username = trimmed;
  }

  String get email => _email;
  set email(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty) {
      throw const ValidationException('email', 'O e-mail é obrigatório.');
    }
    if (!ValidationRules.isValidEmail(trimmed)) {
      throw const ValidationException('email', 'Formato de e-mail inválido.');
    }
    _email = trimmed;
  }

  String? get password => _password;
  set password(String? value) {
    if (value != null) {
      if (!ValidationRules.isValidPassword(value)) {
        throw const ValidationException(
          'password',
          'A senha deve ter entre 8 e 30 caracteres e conter ao menos letras e números.',
        );
      }
      _password = value;
    } else {
      _password = null;
    }
  }

  String? get cpf => _cpf;
  set cpf(String? value) {
    if (value != null && value.trim().isNotEmpty) {
      final clean = value.replaceAll(RegExp(r'\D'), '');
      if (!ValidationRules.isValidCpf(clean)) {
        throw const ValidationException('cpf', 'O CPF informado é inválido.');
      }
      _cpf = clean;
    } else {
      _cpf = null;
    }
  }

  String get role => _role;
  set role(String value) {
    const valid = ['ROLE_CUSTOMER', 'ROLE_COMPANY', 'ROLE_ADMIN', 'candidato', 'empresa'];
    if (!valid.contains(value)) {
      throw ValidationException('role', 'Papel de usuário inválido: $value.');
    }
    _role = value;
  }

  int? get companyId => _companyId;
  set companyId(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('companyId', 'O ID da empresa deve ser positivo.');
    }
    _companyId = value;
  }

  String? get cv => _cv;
  set cv(String? value) {
    if (value != null && value.length > 10000) {
      throw const ValidationException('cv', 'O currículo excede o limite máximo permitido.');
    }
    _cv = value;
  }

  Map<String, dynamic> toJson() => {
    if (_id != null) 'id': _id,
    'username': _username,
    'email': _email,
    if (_password != null) 'password': _password,
    if (_cpf != null) 'cpf': _cpf,
    'role': _role,
    if (_companyId != null) 'companyId': _companyId,
    if (_cv != null) 'cv': _cv,
  };
}
