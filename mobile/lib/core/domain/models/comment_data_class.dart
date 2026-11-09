import '../validation/validation_exception.dart';

/// Dataclass de Comentário com validação rígida
class CommentDataClass {
  int? _id;
  int? _postId;
  late String _authorName;
  String? _authorRole;
  late String _text;
  DateTime? _createdAt;

  CommentDataClass({
    int? id,
    int? postId,
    required String authorName,
    String? authorRole,
    required String text,
    DateTime? createdAt,
  }) {
    if (id != null) this.id = id;
    if (postId != null) this.postId = postId;
    this.authorName = authorName;
    if (authorRole != null) this.authorRole = authorRole;
    this.text = text;
    if (createdAt != null) _createdAt = createdAt;
  }

  int? get id => _id;
  set id(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('id', 'O ID do comentário deve ser positivo.');
    }
    _id = value;
  }

  int? get postId => _postId;
  set postId(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('postId', 'O ID da publicação deve ser positivo.');
    }
    _postId = value;
  }

  String get authorName => _authorName;
  set authorName(String value) {
    final trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      throw const ValidationException('authorName', 'Nome do autor deve ter entre 2 e 100 caracteres.');
    }
    _authorName = trimmed;
  }

  String? get authorRole => _authorRole;
  set authorRole(String? value) => _authorRole = value?.trim();

  String get text => _text;
  set text(String value) {
    final trimmed = value.trim();
    if (trimmed.isEmpty || trimmed.length > 1000) {
      throw const ValidationException('text', 'O comentário deve ter entre 1 e 1000 caracteres.');
    }
    _text = trimmed;
  }

  DateTime? get createdAt => _createdAt;

  Map<String, dynamic> toJson() => {
    if (_id != null) 'id': _id,
    if (_postId != null) 'postId': _postId,
    'authorName': _authorName,
    if (_authorRole != null) 'authorRole': _authorRole,
    'text': _text,
  };
}
