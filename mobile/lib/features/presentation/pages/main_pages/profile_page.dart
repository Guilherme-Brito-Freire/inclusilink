import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_button.dart';
import 'package:inclusilink_mobile/core/widgets/large_btn.dart';
import 'package:inclusilink_mobile/core/widgets/profile_picture.dart';
import 'package:inclusilink_mobile/core/widgets/stacked_large_btns.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  @override
  Widget build(BuildContext context) {
    super.build(context);

    return SingleChildScrollView(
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
                const Text(
                  'Gabriel Silva',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: AppColors.black,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Desenvolvedor Mobile • Flutter & Acessibilidade',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primary,
                  ),
                ),
                const SizedBox(height: 6),
                const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.location_on_outlined,
                      size: 14,
                      color: AppColors.grey,
                    ),
                    SizedBox(width: 4),
                    Text(
                      'São Paulo, SP • Disponível para vagas',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.grey,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                // Estatísticas rápidas do perfil (Seguidores no lugar de Conexões)
                Container(
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  decoration: BoxDecoration(
                    color: AppColors.background,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: const Row(
                    mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                    children: [
                      _ProfileStatItem(value: '4', label: 'Candidaturas'),
                      _ProfileStatItem(value: '38', label: 'Seguidores'),
                      _ProfileStatItem(value: '12', label: 'Publicações'),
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

          const SizedBox(height: 18),
          const Padding(
            padding: EdgeInsets.only(left: 4, bottom: 8),
            child: Text(
              'Carreira & Acessibilidade',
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
                text: 'Meu Currículo & Laudo PCD',
                subtitle: 'PDF atualizado • Recursos assistivos configurados',
                icon: Icons.description_outlined,
                onPressed: () {},
              ),
              LargeBtn(
                text: 'Minhas Candidaturas',
                subtitle: 'Acompanhe seus processos seletivos em andamento',
                icon: Icons.work_history_outlined,
                iconColor: AppColors.secondary,
                onPressed: () {},
              ),
              LargeBtn(
                text: 'Preferências de Acessibilidade',
                subtitle: 'Intérprete de Libras, piso tátil e trabalho híbrido',
                icon: Icons.accessible_forward_rounded,
                iconColor: AppColors.secondary,
                onPressed: () {},
              ),
            ],
          ),

          const SizedBox(height: 18),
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
                onPressed: () {},
              ),
            ],
          ),
        ],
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
