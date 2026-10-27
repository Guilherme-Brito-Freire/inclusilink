import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/features/data/models/feed_post_model.dart';

const List<FeedPostModel> kMockFeedPosts = [
  FeedPostModel(
    id: 'post_1',
    authorName: 'TechNova Brasil',
    authorRole: 'Empresa Parceira • São Paulo, SP',
    timeAgo: 'há 2h',
    tag: 'Vaga Afirmativa',
    title: 'Desenvolvedor(a) Mobile Júnior (100% Remoto)',
    content:
        'Estamos com vagas abertas para pessoas com deficiência no nosso time de produto! Ambiente acessível, mentoria dedicada e equipamentos adaptados.',
    fullDescription:
        'Estamos com vagas abertas para pessoas com deficiência no nosso time de produto e engenharia mobile!\n\nNa TechNova Brasil, acreditamos que produtos verdadeiramente acessíveis são construídos por equipes diversas. Você atuará no desenvolvimento do nosso aplicativo em Flutter, participando desde a concepção de interfaces acessíveis até a implementação de novas funcionalidades.\n\nOferecemos acompanhamento individualizado com tech leads, budget dedicado para configuração de estação de trabalho ergonômica e tecnologias assistivas, além de horários flexíveis.',
    location: '100% Remoto • Brasil',
    accessibilityFeatures: [
      'Intérprete de Libras no Processo',
      'Equipamentos e Softwares Assistivos',
      'Horário Flexível',
      '100% Remoto',
    ],
    highlights: [
      'Conhecimento básico em Flutter / Dart e consumo de APIs REST',
      'Interesse em boas práticas de acessibilidade mobile (TalkBack / VoiceOver)',
      'Plano de saúde, auxílio home office e bolsa de estudos integral',
    ],
    bannerIcon: Icons.laptop_mac_rounded,
    bannerHighlight: 'Vaga 100% Remota • Trilha de Mentoria Inclusiva',
    initialLikes: 42,
    comments: [
      PostCommentModel(
        authorName: 'Lucas Andrade',
        authorRole: 'Desenvolvedor Flutter',
        timeAgo: 'há 1h',
        text: 'Que iniciativa incrível! O processo seletivo conta com intérprete de Libras?',
      ),
      PostCommentModel(
        authorName: 'TechNova Brasil',
        authorRole: 'Empresa Parceira',
        timeAgo: 'há 45m',
        text: 'Sim, Lucas! Todas as etapas contam com suporte completo em Libras e adaptações personalizadas.',
      ),
    ],
  ),
  FeedPostModel(
    id: 'post_2',
    authorName: 'Mariana Costa',
    authorRole: 'UX Designer • Acessibilidade Digital',
    timeAgo: 'há 4h',
    tag: 'Conquista',
    title: 'Primeiro mês na nova equipe pelo InclusiLink!',
    content:
        'Muito feliz em compartilhar que completei meu primeiro mês liderando o design system acessível da equipe. Obrigada a todos pelas conexões!',
    fullDescription:
        'Muito feliz em compartilhar que completei meu primeiro mês liderando o design system acessível da equipe!\n\nConsegui essa oportunidade através das conexões aqui do InclusiLink. Durante essas primeiras quatro semanas, revisamos toda a paleta de contraste do aplicativo, padronizamos a navegação por teclado e leitores de tela, e criamos diretrizes claras para que todos os novos componentes já nasçam inclusivos.\n\nAgradeço demais a comunidade pelo apoio durante o processo seletivo!',
    location: 'Híbrido • Curitiba, PR',
    accessibilityFeatures: [
      'Design System WCAG AAA',
      'Cultura Inclusiva',
      'Comunidade Acessível',
    ],
    highlights: [
      'Revisão completa de contraste e tipografia escalável',
      'Testes de usabilidade com usuários de tecnologias assistivas',
      'Mentoria aberta para novos designers da comunidade InclusiLink',
    ],
    bannerIcon: Icons.workspace_premium_rounded,
    bannerHighlight: 'Design Acessível • Inclusão na Prática',
    initialLikes: 89,
    isLiked: true,
    comments: [
      PostCommentModel(
        authorName: 'Beatriz Lima',
        authorRole: 'Product Manager',
        timeAgo: 'há 3h',
        text: 'Parabéns, Mari! Seu trabalho em acessibilidade é inspirador!',
      ),
      PostCommentModel(
        authorName: 'Carlos Eduardo',
        authorRole: 'QA Engineer',
        timeAgo: 'há 2h',
        text: 'Sucesso demais nessa nova jornada!',
      ),
    ],
  ),
  FeedPostModel(
    id: 'post_3',
    authorName: 'Instituto Conecta+',
    authorRole: 'Comunidade & Capacitação',
    timeAgo: 'há 7h',
    tag: 'Capacitação',
    title: 'Bootcamp Gratuito de Tecnologia com Intérprete de Libras',
    content:
        'Inscrições abertas para a nova turma de desenvolvimento web e mobile com suporte completo em Libras e material adaptado para leitores de tela.',
    fullDescription:
        'Estão abertas as inscrições para a nova turma do Bootcamp Conecta+ de Desenvolvimento Web e Mobile!\n\nO programa tem duração de 12 semanas, é 100% gratuito e online, e foi desenhado do zero para oferecer acessibilidade plena: todas as aulas ao vivo contam com intérpretes de Libras e legendagem em tempo real, e todo o material didático é otimizado para leitores de tela.\n\nAo final do bootcamp, os participantes participam de uma feira de recrutamento exclusiva com empresas parceiras do InclusiLink.',
    location: 'Online • Ao Vivo',
    accessibilityFeatures: [
      'Intérprete de Libras ao Vivo',
      'Material Otimizado para Leitor de Tela',
      'Legendagem em Tempo Real',
      '100% Gratuito',
    ],
    highlights: [
      '12 semanas de imersão prática em Flutter, React e APIs',
      'Projetos reais para o portfólio com acompanhamento de mentores',
      'Conexão direta com empresas parceiras ao final do programa',
    ],
    bannerIcon: Icons.school_rounded,
    bannerHighlight: 'Bootcamp 100% Acessível • Inscrições Abertas',
    initialLikes: 64,
    comments: [
      PostCommentModel(
        authorName: 'Fernanda Rocha',
        authorRole: 'Estudante de ADS',
        timeAgo: 'há 5h',
        text: 'Já fiz minha inscrição! Ansiosa para começar.',
      ),
    ],
  ),
  FeedPostModel(
    id: 'post_4',
    authorName: 'Rafael Mendes',
    authorRole: 'Engenheiro de Software • Backend',
    timeAgo: 'há 1d',
    tag: 'Dica',
    title: 'Como preparar seu currículo para processos seletivos inclusivos',
    content:
        'Separei 5 pontos práticos que me ajudaram a destacar meus projetos e alinhar as adaptações de acessibilidade com os recrutadores.',
    fullDescription:
        'Participar de processos seletivos pode gerar muitas dúvidas sobre como apresentar projetos técnicos e como alinhar necessidades de acessibilidade com a empresa.\n\nSeparei 5 pontos práticos que me ajudaram muito nas últimas entrevistas:\n1. Destaque resultados concretos e links para repositórios nos seus projetos principais.\n2. Descreva de forma clara e objetiva quais recursos ou adaptações garantem sua melhor produtividade.\n3. Use o perfil do InclusiLink para conectar-se com pessoas que já trabalham na empresa.\n4. Peça feedback técnico após os desafios práticos.\n5. Compartilhe suas conquistas e aprendizados com a comunidade!',
    location: 'Artigo da Comunidade',
    accessibilityFeatures: [
      'Guia Prático de Carreira',
      'Leitura Acessível',
      'Mentoria Comunitária',
    ],
    highlights: [
      'Como estruturar projetos no currículo de forma objetiva',
      'Como alinhar adaptações e recursos assistivos com o RH',
      'Como aproveitar a rede do InclusiLink para indicações',
    ],
    bannerIcon: Icons.tips_and_updates_rounded,
    bannerHighlight: '5 Dicas Práticas para Destacar seu Perfil',
    initialLikes: 53,
    comments: [
      PostCommentModel(
        authorName: 'Gabriel Silva',
        authorRole: 'Dev Júnior',
        timeAgo: 'há 18h',
        text: 'Ajudou demais, principalmente a dica sobre descrever os recursos de tecnologia assistiva!',
      ),
    ],
  ),
];
