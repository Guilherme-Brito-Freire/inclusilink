import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/auth_service.dart';
import 'package:inclusilink_mobile/core/api/job_application_api_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_button.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/core/widgets/large_btn.dart';
import 'package:inclusilink_mobile/core/widgets/profile_picture.dart';
import 'package:inclusilink_mobile/core/widgets/stacked_large_btns.dart';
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

  String _userName = 'Gabriel Silva';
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
          _userName = userData['name']?.toString() ??
              userData['username']?.toString() ??
              _userName;
          final role = userData['role']?.toString();
          if (role != null) {
            _userRole = '$role • InclusiLink';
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
            // Foto de perfil centralizada no topo, acima de tudo
            Center(
              child: Stack(
                alignment: Alignment.bottomRight,
                children: [
                  const ProfilePicture(size: 108),
                  Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                      color: AppColors.primary,
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(
                        color: AppColors.white,
                        width: 2,
                      ),
                    ),
                    child: const Icon(
                      Icons.camera_alt_outlined,
                      color: AppColors.white,
                      size: 16,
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

                  // Botões de ação rápida usando o CustomButton conciso
                  Row(
                    children: [
                      Expanded(
                        child: CustomButton(
                          text: 'Editar Perfil',
                          icon: Icons.edit_outlined,
                          onPressed: () {},
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: CustomButton(
                          text: 'Compartilhar',
                          icon: Icons.share_outlined,
                          isOutlined: true,
                          onPressed: () {},
                        ),
                      ),
                    ],
                  ),
                ],
              ),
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
                  onPressed: () {},
                ),
                LargeBtn(
                  text: 'Ajustes de Exibição',
                  subtitle: 'Tamanho da fonte e espaçamento de texto',
                  icon: Icons.text_fields_rounded,
                  onPressed: () {},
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
                  text: 'Configurações de Notificações',
                  subtitle: 'Alertas de vagas próximas e mensagens',
                  icon: Icons.notifications_none_rounded,
                  onPressed: () {},
                ),
                LargeBtn(
                  text: 'Privacidade e Segurança',
                  subtitle: 'Gerenciar senha e visibilidade do perfil',
                  icon: Icons.lock_outline_rounded,
                  onPressed: () {},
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
