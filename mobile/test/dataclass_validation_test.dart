import 'package:flutter_test/flutter_test.dart';
import 'package:inclusilink_mobile/core/domain/models/comment_data_class.dart';
import 'package:inclusilink_mobile/core/domain/models/job_data_class.dart';
import 'package:inclusilink_mobile/core/domain/models/post_data_class.dart';
import 'package:inclusilink_mobile/core/domain/models/user_data_class.dart';
import 'package:inclusilink_mobile/core/domain/validation/validation_exception.dart';

void main() {
  group('UserDataClass Validation Tests', () {
    test('Valid user creates successfully', () {
      final user = UserDataClass(
        username: 'marcos_dev',
        email: 'marcos@teste.com',
        password: 'password123',
      );
      expect(user.username, 'marcos_dev');
      expect(user.email, 'marcos@teste.com');
      expect(user.toJson()['email'], 'marcos@teste.com');
    });

    test('Invalid email throws ValidationException', () {
      expect(
        () => UserDataClass(
          username: 'marcos_dev',
          email: 'not-an-email',
          password: 'password123',
        ),
        throwsA(isA<ValidationException>()),
      );
    });

    test('Short password throws ValidationException', () {
      expect(
        () => UserDataClass(
          username: 'marcos_dev',
          email: 'marcos@teste.com',
          password: '123',
        ),
        throwsA(isA<ValidationException>()),
      );
    });
  });

  group('PostDataClass & CommentDataClass Validation Tests', () {
    test('Valid post and comment create successfully', () {
      final post = PostDataClass(
        name: 'Vaga Acessível React',
        content: 'Excelente oportunidade para desenvolvedores PCD com leitor de tela.',
        tag: 'Vaga Afirmativa',
      );
      expect(post.name, 'Vaga Acessível React');
      expect(post.tag, 'Vaga Afirmativa');

      final comment = CommentDataClass(
        authorName: 'Ana Clara',
        text: 'Tenho interesse nessa oportunidade!',
      );
      expect(comment.authorName, 'Ana Clara');
    });

    test('Blank post content throws ValidationException', () {
      expect(
        () => PostDataClass(
          name: 'Título Válido',
          content: 'a', // menos que 2 caracteres
        ),
        throwsA(isA<ValidationException>()),
      );
    });

    test('Invalid comment author throws ValidationException', () {
      expect(
        () => CommentDataClass(
          authorName: 'a', // menos que 2 caracteres
          text: 'Comentário válido com tamanho correto.',
        ),
        throwsA(isA<ValidationException>()),
      );
    });
  });

  group('JobDataClass Validation Tests', () {
    test('Valid job creates successfully', () {
      final job = JobDataClass(
        name: 'Desenvolvedor Flutter Sênior',
        type: 'Desenvolvimento',
        disabilityType: 'Visual / Geral',
        workModel: 'Remoto',
        salaryRange: 'R\$ 10.000 - R\$ 12.000',
        location: 'São Paulo, SP',
        address: 'Av. Paulista, 1000',
        fullDescription: 'Vaga 100% remota com suporte completo a tecnologias assistivas e leitor de tela.',
        companyId: 1,
      );
      expect(job.name, 'Desenvolvedor Flutter Sênior');
      expect(job.workModel, 'Remoto');
      expect(job.companyId, 1);
    });
  });
}
