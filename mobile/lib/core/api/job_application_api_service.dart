import 'api_client.dart';

class JobApplicationApiService {
  /// Envia candidatura a uma vaga
  static Future<Map<String, dynamic>> applyToJob(
    int jobId, {
    String? coverLetter,
  }) async {
    final payload = {
      'jobId': jobId,
      if (coverLetter != null && coverLetter.isNotEmpty)
        'coverLetter': coverLetter,
      'status': 'PENDING',
    };
    final response = await ApiClient.post('/job-applications', payload);
    return response is Map<String, dynamic> ? response : {};
  }

  /// Lista as candidaturas do usuário logado
  static Future<List<dynamic>> getMyApplications() async {
    final response = await ApiClient.get('/job-applications/my');
    return response is List ? response : [];
  }
}
