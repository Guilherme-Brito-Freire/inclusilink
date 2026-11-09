import '../validation/validation_exception.dart';
import 'comment_data_class.dart';

/// Dataclass de Post com validação rígida
class PostDataClass {
  int? _id;
  late String _name;
  String? _description;
  late String _content;
  String? _tag;
  String? _location;
  String? _bannerHighlight;
  int _likes = 0;
  int? _authorId;
  String? _authorName;
  List<String> _accessibilityFeatures = [];
  List<String> _highlights = [];
  List<CommentDataClass> _comments = [];
  DateTime? _createdAt;

  PostDataClass({
    int? id,
    required String name,
    String? description,
    required String content,
    String? tag,
    String? location,
    String? bannerHighlight,
    int likes = 0,
    int? authorId,
    String? authorName,
    List<String>? accessibilityFeatures,
    List<String>? highlights,
    List<CommentDataClass>? comments,
    DateTime? createdAt,
  }) {
    if (id != null) this.id = id;
    this.name = name;
    if (description != null) this.description = description;
    this.content = content;
    if (tag != null) this.tag = tag;
    if (location != null) this.location = location;
    if (bannerHighlight != null) this.bannerHighlight = bannerHighlight;
    this.likes = likes;
    if (authorId != null) this.authorId = authorId;
    if (authorName != null) _authorName = authorName;
    if (accessibilityFeatures != null) this.accessibilityFeatures = accessibilityFeatures;
    if (highlights != null) this.highlights = highlights;
    if (comments != null) this.comments = comments;
    if (createdAt != null) _createdAt = createdAt;
  }

  int? get id => _id;
  set id(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('id', 'O ID da publicação deve ser positivo.');
    }
    _id = value;
  }

  String get name => _name;
  set name(String value) {
    final trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 150) {
      throw const ValidationException('name', 'O título da publicação deve ter entre 2 e 150 caracteres.');
    }
    _name = trimmed;
  }

  String? get description => _description;
  set description(String? value) {
    if (value != null && value.length > 500) {
      throw const ValidationException('description', 'A descrição não pode ultrapassar 500 caracteres.');
    }
    _description = value?.trim();
  }

  String get content => _content;
  set content(String value) {
    final trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 5000) {
      throw const ValidationException('content', 'O conteúdo da publicação deve ter entre 2 e 5000 caracteres.');
    }
    _content = trimmed;
  }

  String? get tag => _tag;
  set tag(String? value) => _tag = value?.trim();

  String? get location => _location;
  set location(String? value) => _location = value?.trim();

  String? get bannerHighlight => _bannerHighlight;
  set bannerHighlight(String? value) => _bannerHighlight = value?.trim();

  int get likes => _likes;
  set likes(int value) {
    if (value < 0) {
      throw const ValidationException('likes', 'O número de curtidas não pode ser negativo.');
    }
    _likes = value;
  }

  int? get authorId => _authorId;
  set authorId(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('authorId', 'O ID do autor deve ser positivo.');
    }
    _authorId = value;
  }

  String? get authorName => _authorName;

  List<String> get accessibilityFeatures => List.unmodifiable(_accessibilityFeatures);
  set accessibilityFeatures(List<String> value) {
    _accessibilityFeatures = value.map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
  }

  List<String> get highlights => List.unmodifiable(_highlights);
  set highlights(List<String> value) {
    _highlights = value.map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
  }

  List<CommentDataClass> get comments => List.unmodifiable(_comments);
  set comments(List<CommentDataClass> value) {
    _comments = List.from(value);
  }

  void addComment(CommentDataClass comment) {
    _comments.insert(0, comment);
  }

  DateTime? get createdAt => _createdAt;

  Map<String, dynamic> toJson() => {
    if (_id != null) 'id': _id,
    'name': _name,
    if (_description != null) 'description': _description,
    'content': _content,
    if (_tag != null) 'tag': _tag,
    if (_location != null) 'location': _location,
    if (_bannerHighlight != null) 'bannerHighlight': _bannerHighlight,
    'likes': _likes,
    if (_authorId != null) 'authorId': _authorId,
    if (_authorName != null) 'authorName': _authorName,
    'accessibilityFeatures': _accessibilityFeatures,
    'highlights': _highlights,
  };
}
