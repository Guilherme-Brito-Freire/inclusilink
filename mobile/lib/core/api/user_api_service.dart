import 'api_client.dart';

class UserApiService {
  static Future<Map<String, dynamic>?> getById(int id) async {
    final response = await ApiClient.get('/users/$id');
    return response is Map<String, dynamic> ? response : null;
  }

  static Future<List<dynamic>> getAll({String? search}) async {
    final query = search != null && search.isNotEmpty
        ? '?search=${Uri.encodeComponent(search)}'
        : '';
    final response = await ApiClient.get('/users$query');
    return response is List ? response : [];
  }

  static Future<Map<String, dynamic>> update(
    int id,
    Map<String, dynamic> data,
  ) async {
    final response = await ApiClient.put('/users/$id', data);
    return response is Map<String, dynamic> ? response : {};
  }
}
