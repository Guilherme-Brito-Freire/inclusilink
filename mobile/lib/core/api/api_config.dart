import 'dart:io';

class ApiConfig {
  /// Base URL dinâmica dependendo da plataforma (Android Emulator usa 10.0.2.2)
  static String get baseUrl {
    if (Platform.isAndroid) {
      return 'http://10.0.2.2:8080';
    }
    return 'http://localhost:8080';
  }

  static const Duration timeout = Duration(seconds: 10);
}
