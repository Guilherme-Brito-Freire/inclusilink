import 'package:flutter/material.dart';
import 'validation_exception.dart';

/// Handler centralizado de erros de validação para a camada de apresentação do Flutter
class ValidationErrorHandler {
  /// Extrai mensagem amigável a partir de qualquer erro capturado
  static String getErrorMessage(dynamic error) {
    if (error is ValidationException) {
      return error.message;
    }
    return error?.toString() ?? 'Dados inválidos. Verifique os campos preenchidos.';
  }

  /// Exibe um SnackBar vermelho na tela informando o erro de validação
  static void showSnackBar(BuildContext context, dynamic error) {
    final message = getErrorMessage(error);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          message,
          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
        ),
        backgroundColor: Colors.red.shade700,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
        duration: const Duration(seconds: 4),
      ),
    );
  }
}
