import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../api/job_application_api_service.dart';

/// Gerenciador centralizado de candidaturas do usuário no app mobile
class JobApplicationManager {
  static const String _storageKey = 'inclusilink_applied_job_ids';

  /// Notificador reativo contendo o conjunto de IDs de vagas candidatadas
  static final ValueNotifier<Set<String>> appliedJobIdsNotifier =
      ValueNotifier<Set<String>>({});

  static bool _isInitialized = false;

  /// Inicializa o gerenciador carregando os IDs salvos localmente e sincronizando com o backend
  static Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final localList = prefs.getStringList(_storageKey) ?? [];
    final currentSet = Set<String>.from(localList);

    appliedJobIdsNotifier.value = currentSet;
    _isInitialized = true;

    // Sincroniza com as candidaturas reais salvas no banco
    try {
      final myApps = await JobApplicationApiService.getMyApplications();
      for (final app in myApps) {
        if (app is Map<String, dynamic> && app['jobId'] != null) {
          final idStr = app['jobId'].toString();
          currentSet.add(idStr);
          currentSet.add('job_$idStr');
        }
      }
      appliedJobIdsNotifier.value = Set<String>.from(currentSet);
      await prefs.setStringList(_storageKey, currentSet.toList());
    } catch (_) {
      // Ignora erro se for modo visitante ou offline
    }
  }

  /// Verifica se o usuário já se candidatou à vaga especificada
  static bool isApplied(String jobId) {
    if (!_isInitialized && appliedJobIdsNotifier.value.isEmpty) {
      init();
    }
    final set = appliedJobIdsNotifier.value;
    if (set.contains(jobId)) return true;

    // Normalização (ex: "job_1" -> "1" ou vice-versa)
    final numOnly = jobId.replaceAll(RegExp(r'\D'), '');
    if (numOnly.isNotEmpty) {
      if (set.contains(numOnly) || set.contains('job_$numOnly')) {
        return true;
      }
    }
    return false;
  }

  /// Salva a candidatura de forma persistente e notifica a interface
  static Future<void> markAsApplied(String jobId) async {
    final prefs = await SharedPreferences.getInstance();
    final updated = Set<String>.from(appliedJobIdsNotifier.value);

    updated.add(jobId);
    final numOnly = jobId.replaceAll(RegExp(r'\D'), '');
    if (numOnly.isNotEmpty) {
      updated.add(numOnly);
      updated.add('job_$numOnly');
    }

    appliedJobIdsNotifier.value = updated;
    await prefs.setStringList(_storageKey, updated.toList());
  }

  /// Limpa o estado local
  static Future<void> clear() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_storageKey);
    appliedJobIdsNotifier.value = {};
    _isInitialized = false;
  }
}
