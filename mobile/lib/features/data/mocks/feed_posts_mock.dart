import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/features/data/models/feed_post_model.dart';

const List<FeedPostModel> kMockFeedPosts = [
  FeedPostModel(
    authorName: 'TechNova Brasil',
    authorRole: 'Empresa Parceira • São Paulo, SP',
    timeAgo: 'há 2h',
    tag: 'Vaga Afirmativa',
    title: 'Desenvolvedor(a) Mobile Júnior (100% Remoto)',
    content:
        'Estamos com vagas abertas para pessoas com deficiência no nosso time de produto! Ambiente acessível, mentoria dedicada e equipamentos adaptados.',
    bannerIcon: Icons.laptop_mac_rounded,
    bannerHighlight: 'Vaga 100% Remota • Trilha de Mentoria Inclusiva',
    initialLikes: 42,
    initialComments: 11,
  ),
  FeedPostModel(
    authorName: 'Mariana Costa',
    authorRole: 'UX Designer • Acessibilidade Digital',
    timeAgo: 'há 4h',
    tag: 'Conquista',
    title: 'Primeiro mês na nova equipe pelo InclusiLink!',
    content:
        'Muito feliz em compartilhar que completei meu primeiro mês liderando o design system acessível da equipe. Obrigada a todos pelas conexões!',
    bannerIcon: Icons.workspace_premium_rounded,
    bannerHighlight: 'Design Acessível • Inclusão na Prática',
    initialLikes: 89,
    initialComments: 24,
    isLiked: true,
  ),
  FeedPostModel(
    authorName: 'Instituto Conecta+',
    authorRole: 'Comunidade & Capacitação',
    timeAgo: 'há 7h',
    tag: 'Capacitação',
    title: 'Bootcamp Gratuito de Tecnologia com Intérprete de Libras',
    content:
        'Inscrições abertas para a nova turma de desenvolvimento web e mobile com suporte completo em Libras e material adaptado para leitores de tela.',
    bannerIcon: Icons.school_rounded,
    bannerHighlight: 'Bootcamp 100% Acessível • Inscrições Abertas',
    initialLikes: 64,
    initialComments: 18,
  ),
  FeedPostModel(
    authorName: 'Rafael Mendes',
    authorRole: 'Engenheiro de Software • Backend',
    timeAgo: 'há 1d',
    tag: 'Dica',
    title: 'Como preparar seu currículo para processos seletivos inclusivos',
    content:
        'Separei 5 pontos práticos que me ajudaram a destacar meus projetos e alinhar as adaptações de acessibilidade com os recrutadores.',
    bannerIcon: Icons.tips_and_updates_rounded,
    bannerHighlight: '5 Dicas Práticas para Destacar seu Perfil',
    initialLikes: 53,
    initialComments: 9,
  ),
];
