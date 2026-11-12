import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/user_api_service.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/custom_app_bar.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/features/presentation/pages/user_profile_page.dart';

class CommunityMembersPage extends StatefulWidget {
  const CommunityMembersPage({super.key});

  @override
  State<CommunityMembersPage> createState() => _CommunityMembersPageState();
}

class _CommunityMembersPageState extends State<CommunityMembersPage> {
  final TextEditingController _searchController = TextEditingController();
  List<dynamic> _members = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadMembers();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadMembers([String? search]) async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final list = await UserApiService.getAll(search: search);
      if (!mounted) return;
      setState(() {
        _members = list;
        _isLoading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _error = 'Não foi possível carregar a lista de membros.';
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(),
      backgroundColor: AppColors.background,
      body: Column(
        children: [
          // Campo de busca no topo
          Container(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 12),
            color: AppColors.white,
            child: TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Buscar membros por nome ou e-mail...',
                hintStyle: const TextStyle(fontSize: 13, color: AppColors.grey),
                prefixIcon: const Icon(Icons.search, size: 20, color: AppColors.primary),
                suffixIcon: _searchController.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear, size: 18),
                        onPressed: () {
                          _searchController.clear();
                          _loadMembers();
                        },
                      )
                    : null,
                filled: true,
                fillColor: AppColors.background,
                contentPadding: const EdgeInsets.symmetric(vertical: 0, horizontal: 14),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: BorderSide(color: AppColors.primary.withValues(alpha: 0.15)),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: BorderSide(color: AppColors.primary.withValues(alpha: 0.15)),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: const BorderSide(color: AppColors.primary, width: 1.5),
                ),
              ),
              onSubmitted: (val) => _loadMembers(val),
              onChanged: (val) {
                if (val.isEmpty) {
                  _loadMembers();
                }
              },
            ),
          ),
          const Divider(height: 1, thickness: 1, color: Color(0xFFEEEEEE)),

          // Lista de membros
          Expanded(
            child: _isLoading
                ? const Center(child: InclusiSpinner(size: InclusiSpinnerSize.md))
                : _error != null
                    ? Center(
                        child: Text(
                          _error!,
                          style: const TextStyle(color: Colors.red, fontSize: 13),
                        ),
                      )
                    : _members.isEmpty
                        ? const Center(
                            child: Text(
                              'Nenhum membro encontrado.',
                              style: TextStyle(color: AppColors.grey, fontSize: 13),
                            ),
                          )
                        : RefreshIndicator(
                            color: AppColors.primary,
                            onRefresh: () => _loadMembers(_searchController.text),
                            child: ListView.separated(
                              padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 14),
                              itemCount: _members.length,
                              separatorBuilder: (_, index) => const SizedBox(height: 8),
                              itemBuilder: (context, index) {
                                final member = _members[index] as Map<String, dynamic>;
                                final id = member['id'] as int? ?? 0;
                                final username = member['username']?.toString() ?? 'Usuário';
                                final email = member['email']?.toString() ?? '';
                                final role = member['role']?.toString() ?? '';
                                final isCompany = role == 'ROLE_COMPANY';
                                final initials = (username.isNotEmpty
                                        ? username.substring(0, username.length >= 2 ? 2 : 1)
                                        : 'U')
                                    .toUpperCase();

                                return Card(
                                  elevation: 0,
                                  color: AppColors.white,
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(8),
                                    side: BorderSide(
                                      color: AppColors.primary.withValues(alpha: 0.12),
                                    ),
                                  ),
                                  child: ListTile(
                                    contentPadding:
                                        const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                                    leading: CircleAvatar(
                                      radius: 20,
                                      backgroundColor: isCompany ? Colors.amber.shade700 : AppColors.primary,
                                      child: Text(
                                        initials,
                                        style: const TextStyle(
                                          color: AppColors.white,
                                          fontWeight: FontWeight.bold,
                                          fontSize: 13,
                                        ),
                                      ),
                                    ),
                                    title: Text(
                                      username,
                                      style: const TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 14,
                                        color: AppColors.black,
                                      ),
                                    ),
                                    subtitle: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          email,
                                          style: const TextStyle(fontSize: 12, color: AppColors.grey),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          isCompany ? 'Empresa Parceira' : 'Candidato InclusiLink',
                                          style: TextStyle(
                                            fontSize: 11,
                                            fontWeight: FontWeight.w600,
                                            color: isCompany ? Colors.amber.shade900 : AppColors.primary,
                                          ),
                                        ),
                                      ],
                                    ),
                                    trailing: const Icon(
                                      Icons.chevron_right_rounded,
                                      color: AppColors.primary,
                                      size: 20,
                                    ),
                                    onTap: () {
                                      Navigator.of(context).push(
                                        MaterialPageRoute(
                                          builder: (_) => UserProfilePage(userId: id),
                                        ),
                                      );
                                    },
                                  ),
                                );
                              },
                            ),
                          ),
          ),
        ],
      ),
    );
  }
}
