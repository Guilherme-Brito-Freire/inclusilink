/// Exceção lançada quando um campo não atende aos critérios rígidos de validação
class ValidationException implements Exception {
  final String field;
  final String message;
  final dynamic invalidValue;

  const ValidationException(
    this.field,
    this.message, [
    this.invalidValue,
  ]);

  @override
  String toString() => 'ValidationException ($field): $message';
}
