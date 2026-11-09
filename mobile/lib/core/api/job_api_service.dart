import 'api_client.dart';
import '../domain/models/job_data_class.dart';

class JobApiService {
  static Future<List<dynamic>> getJobs({String? search, String? workModel}) async {
    final queryParams = <String>[];
    if (search != null && search.isNotEmpty) queryParams.add('search=${Uri.encodeComponent(search)}');
    if (workModel != null && workModel.isNotEmpty) queryParams.add('workModel=${Uri.encodeComponent(workModel)}');

    final queryString = queryParams.isNotEmpty ? '?${queryParams.join('&')}' : '';
    final response = await ApiClient.get('/jobs$queryString');
    return response is List ? response : [];
  }

  static Future<Map<String, dynamic>?> getJobById(int id) async {
    final response = await ApiClient.get('/jobs/$id');
    return response is Map<String, dynamic> ? response : null;
  }

  static Future<Map<String, dynamic>> createJob(JobDataClass job) async {
    final response = await ApiClient.post('/jobs', job.toJson());
    return response is Map<String, dynamic> ? response : {};
  }
}
