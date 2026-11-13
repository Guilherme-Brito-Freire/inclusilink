import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'api_config.dart';
import 'api_exception.dart';

class ApiClient {
  static const String _tokenKey = 'inclusilink_mobile_token';

  /// Callback global disparado quando o token expira ou o backend retorna 401
  static VoidCallback? onTokenExpired;

  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_tokenKey);
  }

  static Future<void> setToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
  }

  static Future<void> removeToken() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
  }

  /// Verifica se o token JWT está expirado a partir da claim 'exp'
  static bool isTokenExpired([String? token]) {
    if (token == null || token.isEmpty) return true;
    try {
      final parts = token.split('.');
      if (parts.length != 3) return true;
      final payloadNormalized = base64Url.normalize(parts[1]);
      final payloadString = utf8.decode(base64Url.decode(payloadNormalized));
      final Map<String, dynamic> payload = jsonDecode(payloadString);
      if (payload['exp'] == null) return false;
      final expSeconds = payload['exp'] as int;
      final expDate = DateTime.fromMillisecondsSinceEpoch(expSeconds * 1000);
      return DateTime.now().isAfter(expDate);
    } catch (_) {
      return true;
    }
  }

  static Future<dynamic> request({
    required String endpoint,
    required String method,
    dynamic body,
  }) async {
    final url = Uri.parse('${ApiConfig.baseUrl}$endpoint');
    final token = await getToken();

    // Verificação proativa de expiração de token
    if (token != null && isTokenExpired(token)) {
      await removeToken();
      onTokenExpired?.call();
      throw ApiException(
        statusCode: 401,
        message: 'Sessão expirada. Faça login novamente.',
      );
    }

    final headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };

    http.Response response;
    final encodedBody = body != null ? jsonEncode(body) : null;

    try {
      switch (method.toUpperCase()) {
        case 'GET':
          response = await http.get(url, headers: headers).timeout(ApiConfig.timeout);
          break;
        case 'POST':
          response = await http.post(url, headers: headers, body: encodedBody).timeout(ApiConfig.timeout);
          break;
        case 'PUT':
          response = await http.put(url, headers: headers, body: encodedBody).timeout(ApiConfig.timeout);
          break;
        case 'PATCH':
          response = await http.patch(url, headers: headers, body: encodedBody).timeout(ApiConfig.timeout);
          break;
        case 'DELETE':
          response = await http.delete(url, headers: headers).timeout(ApiConfig.timeout);
          break;
        default:
          throw ArgumentError('Método HTTP não suportado: $method');
      }
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException(
        statusCode: 0,
        message: 'Falha de conexão com o servidor: $e',
      );
    }

    // Interceptação reativa de token expirado ou inválido (401)
    if (response.statusCode == 401) {
      await removeToken();
      onTokenExpired?.call();
      throw ApiException(
        statusCode: 401,
        message: 'Sessão expirada ou não autorizada. Faça login novamente.',
      );
    }

    if (response.statusCode == 204) return null;

    dynamic responseData;
    if (response.body.isNotEmpty) {
      try {
        responseData = jsonDecode(response.body);
      } catch (_) {
        responseData = response.body;
      }
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      String msg = 'Erro ${response.statusCode}';
      if (responseData is Map && responseData['message'] != null) {
        msg = responseData['message'].toString();
      }
      throw ApiException(
        statusCode: response.statusCode,
        message: msg,
        data: responseData,
      );
    }

    return responseData;
  }

  static Future<dynamic> get(String endpoint) => request(endpoint: endpoint, method: 'GET');
  static Future<dynamic> post(String endpoint, [dynamic body]) => request(endpoint: endpoint, method: 'POST', body: body);
  static Future<dynamic> put(String endpoint, [dynamic body]) => request(endpoint: endpoint, method: 'PUT', body: body);
  static Future<dynamic> patch(String endpoint, [dynamic body]) => request(endpoint: endpoint, method: 'PATCH', body: body);
  static Future<dynamic> delete(String endpoint) => request(endpoint: endpoint, method: 'DELETE');

  static Future<dynamic> patchMultipart({
    required String endpoint,
    required String fieldName,
    required String filePath,
  }) async {
    final url = Uri.parse('${ApiConfig.baseUrl}$endpoint');
    final token = await getToken();

    final req = http.MultipartRequest('PATCH', url);
    if (token != null) {
      req.headers['Authorization'] = 'Bearer $token';
    }

    req.files.add(await http.MultipartFile.fromPath(fieldName, filePath));

    final streamedResponse = await req.send().timeout(ApiConfig.timeout);
    final response = await http.Response.fromStream(streamedResponse);

    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (response.body.isNotEmpty) {
        return jsonDecode(utf8.decode(response.bodyBytes));
      }
      return {};
    }

    throw ApiException(
      statusCode: response.statusCode,
      message: 'Falha no upload do arquivo (${response.statusCode})',
    );
  }
}
