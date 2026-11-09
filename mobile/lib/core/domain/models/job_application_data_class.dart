import '../validation/validation_exception.dart';

/// Dataclass de Candidatura com getters e setters validadores
class JobApplicationDataClass {
  int? _id;
  late int _jobId;
  late int _candidateId;
  String? _coverLetter;
  String _status = 'PENDING';
  DateTime? _appliedAt;

  JobApplicationDataClass({
    int? id,
    required int jobId,
    required int candidateId,
    String? coverLetter,
    String status = 'PENDING',
    DateTime? appliedAt,
  }) {
    if (id != null) this.id = id;
    this.jobId = jobId;
    this.candidateId = candidateId;
    if (coverLetter != null) this.coverLetter = coverLetter;
    this.status = status;
    if (appliedAt != null) _appliedAt = appliedAt;
  }

  int? get id => _id;
  set id(int? value) {
    if (value != null && value <= 0) {
      throw const ValidationException('id', 'O ID da candidatura deve ser positivo.');
    }
    _id = value;
  }

  int get jobId => _jobId;
  set jobId(int value) {
    if (value <= 0) {
      throw const ValidationException('jobId', 'O ID da vaga deve ser positivo.');
    }
    _jobId = value;
  }

  int get candidateId => _candidateId;
  set candidateId(int value) {
    if (value <= 0) {
      throw const ValidationException('candidateId', 'O ID do candidato deve ser positivo.');
    }
    _candidateId = value;
  }

  String? get coverLetter => _coverLetter;
  set coverLetter(String? value) {
    if (value != null && value.length > 2000) {
      throw const ValidationException('coverLetter', 'A carta de apresentação não pode ultrapassar 2000 caracteres.');
    }
    _coverLetter = value?.trim();
  }

  String get status => _status;
  set status(String value) {
    const valid = ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED'];
    final upper = value.toUpperCase();
    if (!valid.contains(upper)) {
      throw ValidationException('status', 'Status de candidatura inválido: $value.');
    }
    _status = upper;
  }

  DateTime? get appliedAt => _appliedAt;

  Map<String, dynamic> toJson() => {
    if (_id != null) 'id': _id,
    'jobId': _jobId,
    'candidateId': _candidateId,
    if (_coverLetter != null) 'coverLetter': _coverLetter,
    'status': _status,
  };
}
