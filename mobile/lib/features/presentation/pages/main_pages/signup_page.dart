import 'package:flutter/material.dart';
import '../../../../core/api/api_exception.dart';
import '../../../../core/api/auth_service.dart';
import '../../../../core/domain/models/user_data_class.dart';
import '../../../../core/domain/validation/validation_error_handler.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/widgets/custom_button.dart';
import '../../../../core/widgets/custom_text_field.dart';
import '../../../../core/widgets/inclusi_spinner.dart';
import '../home_page.dart';

class SignUpPage extends StatefulWidget {
  const SignUpPage({super.key});

  @override
  State<SignUpPage> createState() => _SignUpPageState();
}

class _SignUpPageState extends State<SignUpPage> {
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _cpfController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  final TextEditingController _confirmPasswordController = TextEditingController();

  String _selectedRole = 'ROLE_CUSTOMER';
  bool _isLoading = false;
  String? _fieldErrorMessage;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _cpfController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  void _handleRegister() async {
    setState(() {
      _fieldErrorMessage = null;
    });

    final name = _nameController.text.trim();
    final email = _emailController.text.trim();
    final cpf = _cpfController.text.trim();
    final password = _passwordController.text;
    final confirmPassword = _confirmPasswordController.text;

    if (password != confirmPassword) {
      setState(() {
        _fieldErrorMessage = 'As senhas informadas não coincidem.';
      });
      return;
    }

    late UserDataClass user;
    try {
      user = UserDataClass(
        username: name,
        email: email,
        password: password,
        cpf: cpf.isNotEmpty ? cpf : null,
        role: _selectedRole,
      );
    } catch (err) {
      setState(() {
        _fieldErrorMessage = ValidationErrorHandler.getErrorMessage(err);
      });
      ValidationErrorHandler.showSnackBar(context, err);
      return;
    }

    setState(() => _isLoading = true);

    try {
      await AuthService.register(user);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Conta criada com sucesso! Seja bem-vindo(a).'),
            backgroundColor: Color(0xFF16A34A),
          ),
        );
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (_) => const HomePage()),
          (route) => false,
        );
      }
    } catch (apiErr) {
      if (mounted) {
        final msg = apiErr is ApiException
            ? apiErr.message
            : 'Erro ao criar conta. Verifique os dados e tente novamente.';
        setState(() {
          _fieldErrorMessage = msg;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(msg),
            backgroundColor: Colors.red.shade700,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppColors.primary),
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: const Text(
          'Criar Conta',
          style: TextStyle(
            color: AppColors.black,
            fontWeight: FontWeight.bold,
            fontSize: 20,
          ),
        ),
      ),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Junte-se ao InclusiLink',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: AppColors.black,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Crie seu perfil profissional e conecte-se a vagas inclusivas',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 13, color: AppColors.grey),
                ),
                const SizedBox(height: 24),

                if (_fieldErrorMessage != null) ...[
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.red.shade50,
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.red.shade200),
                    ),
                    child: Row(
                      children: [
                        Icon(Icons.error_outline, color: Colors.red.shade700, size: 20),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            _fieldErrorMessage!,
                            style: TextStyle(
                              color: Colors.red.shade900,
                              fontSize: 13,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                ],

                // Seletor de Tipo de Conta
                Row(
                  children: [
                    Expanded(
                      child: ChoiceChip(
                        label: const Center(child: Text('Candidato(a)')),
                        selected: _selectedRole == 'ROLE_CUSTOMER',
                        onSelected: (selected) {
                          if (selected) setState(() => _selectedRole = 'ROLE_CUSTOMER');
                        },
                        selectedColor: AppColors.primary.withValues(alpha: 0.15),
                        labelStyle: TextStyle(
                          color: _selectedRole == 'ROLE_CUSTOMER'
                              ? AppColors.primary
                              : AppColors.grey,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: ChoiceChip(
                        label: const Center(child: Text('Empresa')),
                        selected: _selectedRole == 'ROLE_COMPANY',
                        onSelected: (selected) {
                          if (selected) setState(() => _selectedRole = 'ROLE_COMPANY');
                        },
                        selectedColor: AppColors.primary.withValues(alpha: 0.15),
                        labelStyle: TextStyle(
                          color: _selectedRole == 'ROLE_COMPANY'
                              ? AppColors.primary
                              : AppColors.grey,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                CustomTextField(
                  hintText: 'Nome completo',
                  prefixIcon: Icons.person_outline,
                  controller: _nameController,
                ),
                CustomTextField(
                  hintText: 'Seu melhor e-mail',
                  prefixIcon: Icons.email_outlined,
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                ),
                CustomTextField(
                  hintText: 'CPF (apenas números)',
                  prefixIcon: Icons.badge_outlined,
                  controller: _cpfController,
                  keyboardType: TextInputType.number,
                ),
                CustomTextField(
                  hintText: 'Senha (mínimo 8 caracteres com letras e números)',
                  prefixIcon: Icons.lock_outline,
                  isPassword: true,
                  controller: _passwordController,
                ),
                CustomTextField(
                  hintText: 'Confirme a senha',
                  prefixIcon: Icons.lock_outline,
                  isPassword: true,
                  controller: _confirmPasswordController,
                ),
                const SizedBox(height: 24),

                _isLoading
                    ? const Center(child: InclusiSpinner(size: InclusiSpinnerSize.sm))
                    : CustomButton(
                        text: 'Finalizar Cadastro',
                        onPressed: _handleRegister,
                      ),
                const SizedBox(height: 16),

                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Text(
                      'Já possui uma conta?',
                      style: TextStyle(color: AppColors.grey, fontSize: 14),
                    ),
                    TextButton(
                      onPressed: () => Navigator.of(context).pop(),
                      child: const Text(
                        'Fazer Login',
                        style: TextStyle(
                          color: AppColors.primary,
                          fontWeight: FontWeight.bold,
                          fontSize: 14,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
