import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:inclusilink_mobile/core/api/auth_service.dart';
import 'package:inclusilink_mobile/core/api/job_application_api_service.dart';
import 'package:inclusilink_mobile/core/api/user_api_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_button.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/core/widgets/large_btn.dart';
import 'package:inclusilink_mobile/core/widgets/profile_picture.dart';
import 'package:inclusilink_mobile/core/widgets/stacked_large_btns.dart';
import 'package:inclusilink_mobile/features/presentation/pages/community_members_page.dart';
import 'package:inclusilink_mobile/features/presentation/pages/chat_list_page.dart';
import 'package:inclusilink_mobile/features/presentation/pages/main_pages/login_page.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  int? _userId;
  String? _avatarUrl;
  String _userName = 'Gabriel Silva';
  String _userEmail = '';
  String? _userCpf;
  String? _userCv;
  String _userRole = 'Desenvolvedor Mobile • Flutter & Acessibilidade';
  String _userLocation = 'São Paulo, SP • Disponível para vagas';
  int _applicationsCount = 4;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProfileData();
  }

  Future<void> _loadProfileData() async {
    try {
      final userFuture = AuthService.getMe();
      final appsFuture = JobApplicationApiService.getMyApplications();

      final results = await Future.wait([userFuture, appsFuture]);
      if (!mounted) return;

      final userData = results[0] as Map<String, dynamic>?;
      final appsData = results[1] as List<dynamic>?;

      setState(() {
        if (userData != null && userData.isNotEmpty) {
          _userId = userData['id'] as int?;
          _avatarUrl = userData['avatarUrl']?.toString();
          _userName = userData['name']?.toString() ??
              userData['username']?.toString() ??
              _userName;
          _userEmail = userData['email']?.toString() ?? '';
          _userCpf = userData['cpf']?.toString();
          _userCv = userData['cv']?.toString();

          final role = userData['role']?.toString();
          if (role != null) {
            _userRole = role == 'ROLE_COMPANY'
                ? 'Empresa Parceira • InclusiLink'
                : 'Candidato • Acessibilidade';
          }
          final loc = userData['location']?.toString();
          if (loc != null) {
            _userLocation = '$loc • Disponível para vagas';
          }
        }

        if (appsData != null) {
          _applicationsCount = appsData.length;
        }

        _isLoading = false;
      });
    } catch (_) {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _handleLogout() async {
    await AuthService.logout();
    if (mounted) {
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => const LoginPage()),
        (route) => false,
      );
    }
  }

  void _showEditProfileDialog() {
    final nameCtrl = TextEditingController(text: _userName);
    final emailCtrl = TextEditingController(text: _userEmail);
    final cpfCtrl = TextEditingController(text: _userCpf ?? '');
    final cvCtrl = TextEditingController(text: _userCv ?? '');
    bool isSaving = false;
    String? dialogError;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              backgroundColor: AppColors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              title: const Text(
                'Editar Perfil',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18),
              ),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (dialogError != null)
                      Container(
                        padding: const EdgeInsets.all(8),
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: Colors.red.shade50,
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          dialogError!,
                          style: TextStyle(color: Colors.red.shade800, fontSize: 12),
                        ),
                      ),
                    TextField(
                      controller: nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Nome Completo / Usuário *',
                        labelStyle: TextStyle(fontSize: 13),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: emailCtrl,
                      decoration: const InputDecoration(
                        labelText: 'E-mail *',
                        labelStyle: TextStyle(fontSize: 13),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: cpfCtrl,
                      decoration: const InputDecoration(
                        labelText: 'CPF (opcional)',
                        labelStyle: TextStyle(fontSize: 13),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: cvCtrl,
                      maxLines: 3,
                      decoration: const InputDecoration(
                        labelText: 'Biografia / Resumo Profissional',
                        labelStyle: TextStyle(fontSize: 13),
                        alignLabelWithHint: true,
                      ),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: isSaving ? null : () => Navigator.of(ctx).pop(),
                  child: const Text('Cancelar'),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: AppColors.white,
                  ),
                  onPressed: isSaving
                      ? null
                      : () async {
                          if (_userId == null) return;
                          setDialogState(() {
                            isSaving = true;
                            dialogError = null;
                          });

                          try {
                            final updated = await UserApiService.update(_userId!, {
                              'username': nameCtrl.text.trim(),
                              'email': emailCtrl.text.trim(),
                              'cpf': cpfCtrl.text.trim().isNotEmpty ? cpfCtrl.text.trim() : null,
                              'cv': cvCtrl.text.trim().isNotEmpty ? cvCtrl.text.trim() : null,
                            });

                            if (!mounted || !ctx.mounted) return;
                            setState(() {
                              _userName = updated['username']?.toString() ?? _userName;
                              _userEmail = updated['email']?.toString() ?? _userEmail;
                              _userCpf = updated['cpf']?.toString();
                              _userCv = updated['cv']?.toString();
                            });

                            Navigator.of(ctx).pop();
                            if (!mounted) return;
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('Perfil atualizado com sucesso!'),
                                duration: Duration(seconds: 2),
                              ),
                            );
                          } catch (e) {
                            setDialogState(() {
                              isSaving = false;
                              dialogError = 'Erro ao atualizar dados. Verifique os campos.';
                            });
                          }
                        },
                  child: isSaving
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : const Text('Salvar'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _showChangePasswordDialog() {
    final currentPassCtrl = TextEditingController();
    final newPassCtrl = TextEditingController();
    final confirmPassCtrl = TextEditingController();
    bool isSaving = false;
    String? dialogError;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              backgroundColor: AppColors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              title: const Text(
                'Alterar Senha',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18),
              ),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (dialogError != null)
                      Container(
                        padding: const EdgeInsets.all(8),
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: Colors.red.shade50,
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          dialogError!,
                          style: TextStyle(color: Colors.red.shade800, fontSize: 12),
                        ),
                      ),
                    TextField(
                      controller: currentPassCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Senha Atual *',
                        labelStyle: TextStyle(fontSize: 13),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: newPassCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Nova Senha (mínimo 6 caracteres) *',
                        labelStyle: TextStyle(fontSize: 13),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: confirmPassCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Confirmar Nova Senha *',
                        labelStyle: TextStyle(fontSize: 13),
                      ),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: isSaving ? null : () => Navigator.of(ctx).pop(),
                  child: const Text('Cancelar'),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: AppColors.white,
                  ),
                  onPressed: isSaving
                      ? null
                      : () async {
                          if (newPassCtrl.text != confirmPassCtrl.text) {
                            setDialogState(() {
                              dialogError = 'A nova senha e a confirmação não coincidem.';
                            });
                            return;
                          }
                          if (newPassCtrl.text.length < 6) {
                            setDialogState(() {
                              dialogError = 'A nova senha deve ter no mínimo 6 caracteres.';
                            });
                            return;
                          }

                          setDialogState(() {
                            isSaving = true;
                            dialogError = null;
                          });

                          try {
                            await AuthService.changePassword(
                              currentPassword: currentPassCtrl.text,
                              newPassword: newPassCtrl.text,
                            );

                            if (!mounted || !ctx.mounted) return;
                            Navigator.of(ctx).pop();
                            if (!mounted) return;
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('Senha alterada com sucesso!'),
                                duration: Duration(seconds: 2),
                              ),
                            );
                          } catch (e) {
                            setDialogState(() {
                              isSaving = false;
                              dialogError = 'Erro ao alterar senha. Verifique a senha atual.';
                            });
                          }
                        },
                  child: isSaving
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                        )
                      : const Text('Atualizar'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _showAssistiveFeaturesDialog() {
    bool screenReader = true;
    bool highContrast = false;
    bool captions = true;
    bool libras = true;

    showDialog(
      context: context,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              backgroundColor: AppColors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              title: const Text('Recursos Assistivos', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    SwitchListTile(
                      title: const Text('Compatibilidade Leitor de Tela', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      subtitle: const Text('Otimiza rótulos semânticos para TalkBack e VoiceOver', style: TextStyle(fontSize: 12)),
                      value: screenReader,
                      activeThumbColor: AppColors.primary,
                      onChanged: (v) => setDialogState(() => screenReader = v),
                    ),
                    SwitchListTile(
                      title: const Text('Alto Contraste', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      subtitle: const Text('Realça bordas e texto para baixa visão', style: TextStyle(fontSize: 12)),
                      value: highContrast,
                      activeThumbColor: AppColors.primary,
                      onChanged: (v) => setDialogState(() => highContrast = v),
                    ),
                    SwitchListTile(
                      title: const Text('Legendas Automáticas', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      subtitle: const Text('Prioriza mídias com transcrição textual', style: TextStyle(fontSize: 12)),
                      value: captions,
                      activeThumbColor: AppColors.primary,
                      onChanged: (v) => setDialogState(() => captions = v),
                    ),
                    SwitchListTile(
                      title: const Text('Suporte a Libras', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      subtitle: const Text('Exibe conteúdos e vagas adaptadas para surdos', style: TextStyle(fontSize: 12)),
                      value: libras,
                      activeThumbColor: AppColors.primary,
                      onChanged: (v) => setDialogState(() => libras = v),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.of(ctx).pop(),
                  child: const Text('Fechar'),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                  onPressed: () {
                    Navigator.of(ctx).pop();
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Preferências assistivas salvas com sucesso!'),
                        duration: Duration(seconds: 2),
                      ),
                    );
                  },
                  child: const Text('Salvar'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _showDisplaySettingsDialog() {
    double fontScale = 1.0;

    showDialog(
      context: context,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              backgroundColor: AppColors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              title: const Text('Ajustes de Exibição', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Tamanho do Texto no Aplicativo', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 8),
                  Slider(
                    value: fontScale,
                    min: 0.8,
                    max: 1.4,
                    divisions: 3,
                    label: fontScale == 0.8 ? 'Pequeno' : (fontScale == 1.0 ? 'Padrão' : (fontScale == 1.2 ? 'Grande' : 'Extra Grande')),
                    activeColor: AppColors.primary,
                    onChanged: (v) => setDialogState(() => fontScale = v),
                  ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: const [
                      Text('A', style: TextStyle(fontSize: 12)),
                      Text('Padrão', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                      Text('A', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ],
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.of(ctx).pop(),
                  child: const Text('Fechar'),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                  onPressed: () {
                    Navigator.of(ctx).pop();
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Ajustes de exibição aplicados!'),
                        duration: Duration(seconds: 2),
                      ),
                    );
                  },
                  child: const Text('Salvar'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  void _showNotificationSettingsDialog() {
    bool nearbyJobs = true;
    bool messages = true;
    bool applicationUpdates = true;

    showDialog(
      context: context,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              backgroundColor: AppColors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              title: const Text('Configurar Notificações', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    SwitchListTile(
                      title: const Text('Vagas Próximas via GPS', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      subtitle: const Text('Alertas quando uma vaga compatível surgir perto de você', style: TextStyle(fontSize: 12)),
                      value: nearbyJobs,
                      activeThumbColor: AppColors.primary,
                      onChanged: (v) => setDialogState(() => nearbyJobs = v),
                    ),
                    SwitchListTile(
                      title: const Text('Atualizações de Candidaturas', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      subtitle: const Text('Acompanhamento de status (aprovado/em análise)', style: TextStyle(fontSize: 12)),
                      value: applicationUpdates,
                      activeThumbColor: AppColors.primary,
                      onChanged: (v) => setDialogState(() => applicationUpdates = v),
                    ),
                    SwitchListTile(
                      title: const Text('Mensagens & Interações', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      subtitle: const Text('Respostas em publicações e mensagens de recrutadores', style: TextStyle(fontSize: 12)),
                      value: messages,
                      activeThumbColor: AppColors.primary,
                      onChanged: (v) => setDialogState(() => messages = v),
                    ),
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.of(ctx).pop(),
                  child: const Text('Fechar'),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: Colors.white),
                  onPressed: () {
                    Navigator.of(ctx).pop();
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Configurações de notificações salvas!'),
                        duration: Duration(seconds: 2),
                      ),
                    );
                  },
                  child: const Text('Salvar'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  Future<void> _pickAndUploadAvatar(ImageSource source) async {
    if (_userId == null) return;
    try {
      final picker = ImagePicker();
      final pickedFile = await picker.pickImage(
        source: source,
        maxWidth: 1024,
        maxHeight: 1024,
        imageQuality: 85,
      );

      if (pickedFile == null || !mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Enviando nova foto de perfil...'),
          duration: Duration(seconds: 1),
        ),
      );

      final updated = await UserApiService.uploadAvatar(_userId!, pickedFile.path);
      if (!mounted) return;

      PaintingBinding.instance.imageCache.clear();
      PaintingBinding.instance.imageCache.clearLiveImages();

      setState(() {
        _avatarUrl = updated['avatarUrl']?.toString();
      });

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Foto de perfil atualizada com sucesso!'),
          duration: Duration(seconds: 2),
        ),
      );
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Erro ao atualizar foto de perfil.'),
          duration: Duration(seconds: 2),
        ),
      );
    }
  }

  void _showAvatarOptions() {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (ctx) {
        return SafeArea(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 16),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text(
                  'Foto de Perfil',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 12),
                ListTile(
                  leading: const Icon(Icons.camera_alt_outlined, color: AppColors.primary),
                  title: const Text('Tirar foto (Câmera)'),
                  onTap: () {
                    Navigator.of(ctx).pop();
                    _pickAndUploadAvatar(ImageSource.camera);
                  },
                ),
                ListTile(
                  leading: const Icon(Icons.photo_library_outlined, color: AppColors.primary),
                  title: const Text('Escolher da galeria'),
                  onTap: () {
                    Navigator.of(ctx).pop();
                    _pickAndUploadAvatar(ImageSource.gallery);
                  },
                ),
                if (_avatarUrl != null && _avatarUrl!.isNotEmpty)
                  ListTile(
                    leading: const Icon(Icons.delete_outline_rounded, color: Colors.red),
                    title: const Text(
                      'Remover foto (usar iniciais)',
                      style: TextStyle(color: Colors.red),
                    ),
                    onTap: () async {
                      Navigator.of(ctx).pop();
                      if (_userId == null) return;
                      try {
                        await UserApiService.deleteAvatar(_userId!);
                        if (!mounted) return;
                        PaintingBinding.instance.imageCache.clear();
                        PaintingBinding.instance.imageCache.clearLiveImages();
                        setState(() {
                          _avatarUrl = null;
                        });
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Foto removida. Suas iniciais estão ativas!'),
                            duration: Duration(seconds: 2),
                          ),
                        );
                      } catch (_) {
                        if (!mounted) return;
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Erro ao remover foto.')),
                        );
                      }
                    },
                  ),
              ],
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);

    if (_isLoading) {
      return const Center(
        child: InclusiSpinner(size: InclusiSpinnerSize.md),
      );
    }

    return RefreshIndicator(
      color: AppColors.primary,
      onRefresh: _loadProfileData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(
          parent: BouncingScrollPhysics(),
        ),
        padding: const EdgeInsets.fromLTRB(14, 18, 14, 40),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Foto de perfil centralizada no topo
            Center(
              child: Stack(
                alignment: Alignment.bottomRight,
                children: [
                  ProfilePicture(
                    size: 108,
                    imageUrl: _avatarUrl,
                    name: _userName,
                  ),
                  InkWell(
                    onTap: _showAvatarOptions,
                    borderRadius: BorderRadius.circular(20),
                    child: Container(
                      padding: const EdgeInsets.all(7),
                      decoration: BoxDecoration(
                        color: AppColors.primary,
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: AppColors.white,
                          width: 2.5,
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: AppColors.black.withValues(alpha: 0.15),
                            blurRadius: 4,
                            offset: const Offset(0, 2),
                          ),
                        ],
                      ),
                      child: const Icon(
                        Icons.camera_alt_rounded,
                        color: AppColors.white,
                        size: 17,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),

            // Card Principal do Perfil
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AppColors.white,
                borderRadius: BorderRadius.circular(6),
                border: Border.all(
                  color: AppColors.primary.withValues(alpha: 0.12),
                ),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.black.withValues(alpha: 0.03),
                    blurRadius: 6,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Column(
                children: [
                  Text(
                    _userName,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.black,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _userRole,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: AppColors.primary,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(
                        Icons.location_on_outlined,
                        size: 14,
                        color: AppColors.grey,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        _userLocation,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.grey,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // Estatísticas rápidas do perfil
                  Container(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    decoration: BoxDecoration(
                      color: AppColors.background,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      children: [
                        _ProfileStatItem(
                          value: '$_applicationsCount',
                          label: 'Candidaturas',
                        ),
                        const _ProfileStatItem(value: '38', label: 'Seguidores'),
                        const _ProfileStatItem(value: '12', label: 'Publicações'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),

                  // Botões de ação rápida funcionais
                  Row(
                    children: [
                      Expanded(
                        child: CustomButton(
                          text: 'Editar Perfil',
                          icon: Icons.edit_outlined,
                          onPressed: _showEditProfileDialog,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: CustomButton(
                          text: 'Compartilhar',
                          icon: Icons.share_outlined,
                          isOutlined: true,
                          onPressed: () {
                            final link = _userId != null
                                ? 'https://inclusilink.com.br/perfil/$_userId'
                                : 'https://inclusilink.com.br/perfil';
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text('Link do seu perfil público: $link'),
                                duration: const Duration(seconds: 3),
                              ),
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Seção: Comunidade Inclusiva (Buscar membros)
            const Padding(
              padding: EdgeInsets.only(left: 4, bottom: 8),
              child: Text(
                'Comunidade & Membros',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.bold,
                  color: AppColors.grey,
                ),
              ),
            ),

            StackedLargeBtns(
              children: [
                LargeBtn(
                  text: 'Minhas Mensagens & Conversas',
                  subtitle: 'Acesse conversas com recrutadores e empresas em tempo real',
                  icon: Icons.chat_bubble_outline_rounded,
                  onPressed: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => const ChatListPage(),
                      ),
                    );
                  },
                ),
                LargeBtn(
                  text: 'Explorar Membros da Comunidade',
                  subtitle: 'Conheça outros candidatos, profissionais e recrutadores',
                  icon: Icons.people_outline_rounded,
                  onPressed: () {
                    Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => const CommunityMembersPage(),
                      ),
                    );
                  },
                ),
              ],
            ),
            const SizedBox(height: 20),

            // Seção de Preferências de Acessibilidade
            const Padding(
              padding: EdgeInsets.only(left: 4, bottom: 8),
              child: Text(
                'Preferências de Acessibilidade',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.bold,
                  color: AppColors.grey,
                ),
              ),
            ),

            StackedLargeBtns(
              children: [
                LargeBtn(
                  text: 'Recursos Assistivos Ativos',
                  subtitle: 'Leitor de tela, alto contraste e legendas',
                  icon: Icons.accessibility_new_rounded,
                  onPressed: _showAssistiveFeaturesDialog,
                ),
                LargeBtn(
                  text: 'Ajustes de Exibição',
                  subtitle: 'Tamanho da fonte e espaçamento de texto',
                  icon: Icons.text_fields_rounded,
                  onPressed: _showDisplaySettingsDialog,
                ),
              ],
            ),
            const SizedBox(height: 20),

            // Seção de Conta e Ações do Sistema
            const Padding(
              padding: EdgeInsets.only(left: 4, bottom: 8),
              child: Text(
                'Conta & Sistema',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.bold,
                  color: AppColors.grey,
                ),
              ),
            ),

            StackedLargeBtns(
              children: [
                LargeBtn(
                  text: 'Alterar Senha de Acesso',
                  subtitle: 'Atualizar credencial de segurança da sua conta',
                  icon: Icons.lock_outline_rounded,
                  onPressed: _showChangePasswordDialog,
                ),
                LargeBtn(
                  text: 'Configurações de Notificações',
                  subtitle: 'Alertas de vagas próximas e mensagens',
                  icon: Icons.notifications_none_rounded,
                  onPressed: _showNotificationSettingsDialog,
                ),
                LargeBtn(
                  text: 'Sair da Conta',
                  subtitle: 'Encerrar sessão no dispositivo atual',
                  icon: Icons.logout_rounded,
                  isDestructive: true,
                  onPressed: _handleLogout,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _ProfileStatItem extends StatelessWidget {
  final String value;
  final String label;

  const _ProfileStatItem({
    required this.value,
    required this.label,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(
          value,
          style: const TextStyle(
            fontSize: 17,
            fontWeight: FontWeight.bold,
            color: AppColors.primary,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          label,
          style: const TextStyle(
            fontSize: 11,
            color: AppColors.grey,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }
}
