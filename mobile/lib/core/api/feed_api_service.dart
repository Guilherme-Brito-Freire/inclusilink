import 'api_client.dart';
import '../domain/models/post_data_class.dart';
import '../domain/models/comment_data_class.dart';

class FeedApiService {
  static Future<List<dynamic>> getPosts() async {
    final response = await ApiClient.get('/posts');
    return response is List ? response : [];
  }

  static Future<Map<String, dynamic>> createPost(PostDataClass post) async {
    final response = await ApiClient.post('/posts', post.toJson());
    return response is Map<String, dynamic> ? response : {};
  }

  static Future<void> likePost(int postId) async {
    await ApiClient.post('/posts/$postId/like');
  }

  static Future<void> unlikePost(int postId) async {
    await ApiClient.delete('/posts/$postId/like');
  }

  static Future<Map<String, dynamic>> addComment(int postId, CommentDataClass comment) async {
    final response = await ApiClient.post('/posts/$postId/comments', comment.toJson());
    return response is Map<String, dynamic> ? response : {};
  }

  static Future<List<dynamic>> getComments(int postId) async {
    final response = await ApiClient.get('/posts/$postId/comments');
    return response is List ? response : [];
  }
}
