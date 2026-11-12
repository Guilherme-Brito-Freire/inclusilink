import 'api_client.dart';
import '../domain/models/user_data_class.dart';

class AuthService {
  static Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final response = await ApiClient.post('/auth/login', {
      'email': email,
      'password': password,
    });

    if (response is Map<String, dynamic> && response['token'] != null) {
      await ApiClient.setToken(response['token'].toString());
    }

    return response is Map<String, dynamic> ? response : {};
  }

  static Future<Map<String, dynamic>> register(UserDataClass user) async {
    final response = await ApiClient.post('/auth/register', user.toJson());

    if (response is Map<String, dynamic> && response['token'] != null) {
      await ApiClient.setToken(response['token'].toString());
    }

    return response is Map<String, dynamic> ? response : {};
  }

  static Future<Map<String, dynamic>?> getMe() async {
    final response = await ApiClient.get('/auth/me');
    return response is Map<String, dynamic> ? response : null;
  }

  static Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    await ApiClient.put('/auth/change-password', {
      'currentPassword': currentPassword,
      'newPassword': newPassword,
    });
  }

  static Future<void> logout() async {
    await ApiClient.removeToken();
  }
}
