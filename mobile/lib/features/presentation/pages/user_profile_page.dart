import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:inclusilink_mobile/core/api/user_api_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_app_bar.dart';
import 'package:inclusilink_mobile/core/widgets/custom_button.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/core/widgets/profile_picture.dart';
import 'package:inclusilink_mobile/features/presentation/pages/chat_conversation_page.dart';

class UserProfilePage extends StatefulWidget {
  final int userId;

  const UserProfilePage({
    super.key,
    required this.userId,
  });

  @override
  State<UserProfilePage> createState() => _UserProfilePageState();
}

class _UserProfilePageState extends State<UserProfilePage> {
  static const String _connectionsPrefKey = 'inclusilink_user_connections';

  Map<String, dynamic>? _user;
  bool _isLoading = true;
  String? _error;
  bool _isConnected = false;

  @override
  void initState() {
    super.initState();
    _loadConnectionStatus();
    _loadUser();
  }

  Future<void> _loadConnectionStatus() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final list = prefs.getStringList(_connectionsPrefKey) ?? [];
      if (mounted) {
        setState(() {
          _isConnected = list.contains(widget.userId.toString());
        });
      }
    } catch (_) {}
  }

  Future<void> _toggleConnection(String username) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final list = (prefs.getStringList(_connectionsPrefKey) ?? []).toList();
      final idStr = widget.userId.toString();
      final nextState = !_isConnected;

      if (nextState) {
        if (!list.contains(idStr)) {
          list.add(idStr);
        }
      } else {
        list.remove(idStr);
      }

      await prefs.setStringList(_connectionsPrefKey, list);

      if (!mounted) return;
      setState(() {
        _isConnected = nextState;
      });

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            nextState
                ? 'Conexão estabelecida com $username! ✓'
                : 'Conexão desfeita com sucesso.',
          ),
          duration: const Duration(seconds: 2),
          backgroundColor: nextState ? const Color(0xFF10B981) : AppColors.primary,
        ),
      );
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isConnected = !_isConnected;
      });
    }
  }

  Future<void> _loadUser() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final data = await UserApiService.getById(widget.userId);
      if (!mounted) return;
      setState(() {
        _user = data;
        _isLoading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = 'Não foi possível carregar o perfil do usuário.';
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        appBar: CustomAppBar(),
        backgroundColor: AppColors.background,
        body: Center(
          child: InclusiSpinner(size: InclusiSpinnerSize.md),
        ),
      );
    }

    if (_error != null || _user == null) {
      return Scaffold(
        appBar: const CustomAppBar(),
        backgroundColor: AppColors.background,
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.error_outline_rounded, size: 48, color: Colors.red),
                const SizedBox(height: 12),
                Text(
                  _error ?? 'Usuário não encontrado',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 16),
                CustomButton(
                  text: 'Tentar Novamente',
                  onPressed: _loadUser,
                ),
              ],
            ),
          ),
        ),
      );
    }

    final username = _user!['username']?.toString() ?? 'Usuário InclusiLink';
    final email = _user!['email']?.toString() ?? '';
    final role = _user!['role']?.toString() ?? 'ROLE_CUSTOMER';
    final isCompany = role == 'ROLE_COMPANY';
    final companyName = _user!['companyName']?.toString();
    final cv = _user!['cv']?.toString();

    return Scaffold(
      appBar: const CustomAppBar(),
      backgroundColor: AppColors.background,
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 20, 16, 40),
        child: Column(
          children: [
            // Avatar do usuário (Foto MinIO ou Iniciais)
            ProfilePicture(
              size: 96,
              imageUrl: _user!['avatarUrl']?.toString(),
              name: username,
            ),
            const SizedBox(height: 14),

            // Card principal
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AppColors.white,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppColors.primary.withValues(alpha: 0.12)),
              ),
              child: Column(
                children: [
                  Text(
                    username,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.black,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                    decoration: BoxDecoration(
                      color: isCompany ? Colors.amber.shade50 : AppColors.secondary.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      isCompany ? 'Empresa Parceira • ${companyName ?? 'Corporativo'}' : 'Candidato • Membro da Comunidade',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isCompany ? Colors.amber.shade900 : AppColors.primary,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    email,
                    style: const TextStyle(fontSize: 13, color: AppColors.grey),
                  ),
                  const SizedBox(height: 16),

                  Row(
                    children: [
                      Expanded(
                        flex: 5,
                        child: CustomButton(
                          text: _isConnected ? 'Conectado ✓' : 'Conectar-se',
                          isOutlined: _isConnected,
                          onPressed: () => _toggleConnection(username),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        flex: 5,
                        child: CustomButton(
                          text: 'Mensagem',
                          icon: Icons.chat_bubble_outline_rounded,
                          onPressed: () {
                            Navigator.of(context).push(
                              MaterialPageRoute(
                                builder: (_) => ChatConversationPage(
                                  targetUserId: widget.userId,
                                  targetUserName: username,
                                  initialTopic: 'Olá, gostaria de conversar sobre oportunidades e conexões no InclusiLink!',
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                      const SizedBox(width: 8),
                      IconButton(
                        tooltip: 'Compartilhar Perfil',
                        style: IconButton.styleFrom(
                          backgroundColor: AppColors.background,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                            side: BorderSide(color: AppColors.primary.withValues(alpha: 0.2)),
                          ),
                        ),
                        icon: const Icon(Icons.share_outlined, color: AppColors.primary, size: 20),
                        onPressed: () {
                          final link = 'https://inclusilink.com.br/perfil/${widget.userId}';
                          Clipboard.setData(ClipboardData(text: link));
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Link do perfil copiado para a área de transferência!'),
                              duration: Duration(seconds: 2),
                            ),
                          );
                        },
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),

            // Card de Biografia / Currículo se houver
            if (cv != null && cv.isNotEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppColors.white,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.primary.withValues(alpha: 0.12)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Resumo Profissional / Biografia',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      cv,
                      style: const TextStyle(fontSize: 13, color: AppColors.black, height: 1.4),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}
