/// Regras e algoritmos de validação estritos idênticos ao backend Java
class ValidationRules {
  /// Validação de CPF com verificação matemática dos dois dígitos verificadores
  static bool isValidCpf(String? cpfRaw) {
    if (cpfRaw == null || cpfRaw.trim().isEmpty) return false;
    final cpf = cpfRaw.replaceAll(RegExp(r'\D'), '');

    if (cpf.length != 11) return false;

    // Rejeita todos os dígitos repetidos
    if (RegExp(r'^(\d)\1{10}$').hasMatch(cpf)) return false;

    int sm = 0;
    int peso = 10;
    for (int i = 0; i < 9; i++) {
      final num = int.parse(cpf[i]);
      sm += num * peso;
      peso -= 1;
    }

    int r = 11 - (sm % 11);
    final dig10 = (r == 10 || r == 11) ? '0' : r.toString();

    sm = 0;
    peso = 11;
    for (int i = 0; i < 10; i++) {
      final num = int.parse(cpf[i]);
      sm += num * peso;
      peso -= 1;
    }

    r = 11 - (sm % 11);
    final dig11 = (r == 10 || r == 11) ? '0' : r.toString();

    return dig10 == cpf[9] && dig11 == cpf[10];
  }

  /// Validação de CNPJ com cálculo dos pesos w1 e w2
  static bool isValidCnpj(String? cnpjRaw) {
    if (cnpjRaw == null || cnpjRaw.trim().isEmpty) return false;
    final cnpj = cnpjRaw.replaceAll(RegExp(r'[./-]'), '').toUpperCase();

    if (!RegExp(r'^[A-Z0-9]{12}\d{2}$').hasMatch(cnpj)) return false;
    if (RegExp(r'^(.)\1{13}$').hasMatch(cnpj)) return false;

    const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    int dv(String base, List<int> w) {
      int s = 0;
      for (int i = 0; i < w.length; i++) {
        s += (base.codeUnitAt(i) - 48) * w[i];
      }
      final r = s % 11;
      return r < 2 ? 0 : 11 - r;
    }

    final d1 = dv(cnpj.substring(0, 12), w1);
    final d2 = dv(cnpj.substring(0, 12) + d1.toString(), w2);

    return d1 == (cnpj.codeUnitAt(12) - 48) && d2 == (cnpj.codeUnitAt(13) - 48);
  }

  /// Validação de formato de e-mail RFC
  static bool isValidEmail(String? email) {
    if (email == null || email.trim().isEmpty) return false;
    final re = RegExp(
      r'^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,7}$',
    );
    return re.hasMatch(email.trim());
  }

  /// Validação de senha: min 8, max 30, letras e números
  static bool isValidPassword(String? password) {
    if (password == null) return false;
    if (password.length < 8 || password.length > 30) return false;
    final hasLetter = RegExp(r'[a-zA-Z]').hasMatch(password);
    final hasNumber = RegExp(r'[0-9]').hasMatch(password);
    return hasLetter && hasNumber;
  }
}
