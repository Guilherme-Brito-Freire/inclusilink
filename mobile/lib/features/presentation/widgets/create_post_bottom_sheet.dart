import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/core/api/feed_api_service.dart';
import 'package:inclusilink_mobile/core/domain/models/post_data_class.dart';
import 'package:inclusilink_mobile/core/domain/validation/validation_error_handler.dart';
import 'package:inclusilink_mobile/core/theme/app_colors.dart';
import 'package:inclusilink_mobile/core/widgets/inclusi_spinner.dart';
import 'package:inclusilink_mobile/features/data/models/feed_post_model.dart';

class CreatePostBottomSheet extends StatefulWidget {
  final ValueChanged<FeedPostModel> onPostCreated;

  const CreatePostBottomSheet({
    super.key,
    required this.onPostCreated,
  });

  static Future<void> show({
    required BuildContext context,
    required ValueChanged<FeedPostModel> onPostCreated,
  }) {
    return showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => CreatePostBottomSheet(
        onPostCreated: onPostCreated,
      ),
    );
  }

  @override
  State<CreatePostBottomSheet> createState() => _CreatePostBottomSheetState();
}

class _CreatePostBottomSheetState extends State<CreatePostBottomSheet> {
  final _titleController = TextEditingController();
  final _contentController = TextEditingController();
  final _highlightController = TextEditingController();
  String _selectedTag = 'Conquista';
  bool _isSubmitting = false;

  static const List<String> _tags = [
    'Conquista',
    'Vaga Afirmativa',
    'Capacitação',
    'Dica',
  ];

  @override
  void dispose() {
    _titleController.dispose();
    _contentController.dispose();
    _highlightController.dispose();
    super.dispose();
  }

  void _submit() async {
    final title = _titleController.text.trim();
    final content = _contentController.text.trim();
    final highlight = _highlightController.text.trim();

    try {
      final postData = PostDataClass(
        name: title,
        content: content,
        description: content,
        tag: _selectedTag,
        bannerHighlight: highlight.isNotEmpty ? highlight : title,
        location: 'Brasil • Remoto',
      );

      setState(() => _isSubmitting = true);

      Map<String, dynamic> response = {};
      try {
        response = await FeedApiService.createPost(postData);
      } catch (_) {
        // Fallback local se rede indisponível
      }

      final newPost = response.isNotEmpty
          ? FeedPostModel.fromJson(response)
          : FeedPostModel(
              id: 'post_${DateTime.now().millisecondsSinceEpoch}',
              authorName: 'Você',
              authorRole: 'Membro InclusiLink',
              timeAgo: 'agora',
              tag: _selectedTag,
              title: title,
              content: content,
              bannerIcon: Icons.campaign_rounded,
              bannerHighlight: highlight.isNotEmpty ? highlight : title,
              initialLikes: 0,
              comments: const [],
            );

      widget.onPostCreated(newPost);
      if (mounted) {
        Navigator.of(context).pop();
      }
    } catch (err) {
      if (mounted) {
        ValidationErrorHandler.showSnackBar(context, err);
      }
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;

    return Container(
      padding: EdgeInsets.fromLTRB(16, 12, 16, 16 + bottomInset),
      decoration: const BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(12)),
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: Container(
                width: 42,
                height: 4,
                decoration: BoxDecoration(
                  color: AppColors.grey.withValues(alpha: 0.35),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                const Text(
                  'Criar Publicação',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: AppColors.black,
                  ),
                ),
                const Spacer(),
                IconButton(
                  onPressed: () => Navigator.of(context).pop(),
                  icon: const Icon(Icons.close, color: AppColors.grey),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              children: _tags.map((tag) {
                final selected = tag == _selectedTag;
                return ChoiceChip(
                  label: Text(tag),
                  selected: selected,
                  selectedColor: AppColors.secondary.withValues(alpha: 0.2),
                  onSelected: (_) => setState(() => _selectedTag = tag),
                );
              }).toList(),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _titleController,
              decoration: InputDecoration(
                labelText: 'Título do Post',
                filled: true,
                fillColor: AppColors.background,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(6),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _contentController,
              maxLines: 3,
              decoration: InputDecoration(
                labelText: 'O que você quer compartilhar?',
                filled: true,
                fillColor: AppColors.background,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(6),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _highlightController,
              decoration: InputDecoration(
                labelText: 'Texto em destaque no banner (opcional)',
                filled: true,
                fillColor: AppColors.background,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(6),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
            const SizedBox(height: 16),
            _isSubmitting
                ? const Center(
                    child: Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: InclusiSpinner(size: InclusiSpinnerSize.sm),
                    ),
                  )
                : ElevatedButton.icon(
                    onPressed: _submit,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      foregroundColor: AppColors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(6),
                      ),
                    ),
                    icon: const Icon(Icons.check_rounded),
                    label: const Text(
                      'Publicar',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                    ),
                  ),
          ],
        ),
      ),
    );
  }
}
