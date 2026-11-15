import 'package:flutter/material.dart';
import 'package:inclusilink_mobile/features/data/models/job_opportunity_model.dart';

const List<String> kExploreFilters = [
  'Todos',
  'Mais próximas',
  'Até 5 km',
  'Híbrido',
  'Presencial',
  'Remoto',
  'Libras',
  'Cadeirante',
];

const List<JobOpportunityModel> kMockJobOpportunities = [
  JobOpportunityModel(
    id: 'job_1',
    roleTitle: 'Analista de Suporte e Acessibilidade',
    companyName: 'InovaTech Soluções',
    neighborhood: 'Bela Vista • São Paulo, SP',
    address: 'Avenida Paulista, 1100, Bela Vista, São Paulo, SP',
    workModel: 'Híbrido',
    salaryRange: 'R\$ 3.800 - R\$ 4.500',
    accessibilityBadges: ['Piso Tátil', 'Elevador Adaptado', 'Leitor de Tela'],
    fullDescription:
        'A InovaTech Soluções busca Analista de Suporte e Acessibilidade para atuar no atendimento técnico interno e na validação de acessibilidade dos sistemas corporativos.\n\nO prédio comercial conta com acesso nivelado desde a calçada, piso tátil direcional em todos os andares, elevadores com comando em Braille e aviso sonoro, além de estações de trabalho pré-configuradas com NVDA e JAWS.',
    requirements: [
      'Experiência ou vivência com suporte técnico de TI ou atendimento ao usuário',
      'Conhecimento básico em ferramentas de acessibilidade (leitores de tela, alto contraste)',
      'Boa comunicação e trabalho em equipe',
    ],
    benefits: [
      'Vale Refeição / Alimentação de R\$ 1.100/mês',
      'Plano de Saúde e Odontológico sem coparticipação',
      'Auxílio Transporte ou Estacionamento próprio reservado',
      'Auxílio Home Office e equipamentos ergonômicos',
    ],
    companyIcon: Icons.computer_rounded,
    postedTime: 'Hoje',
  ),
  JobOpportunityModel(
    id: 'job_2',
    roleTitle: 'Desenvolvedor(a) Front-End Júnior',
    companyName: 'Banco Horizonte',
    neighborhood: 'Vila Olímpia • São Paulo, SP',
    address: 'Rua Funchal, 418, Vila Olímpia, São Paulo, SP',
    workModel: 'Híbrido',
    salaryRange: 'R\$ 4.600 - R\$ 5.400',
    accessibilityBadges: ['Intérprete de Libras', 'Rampa de Acesso', 'Mesa Regulável'],
    fullDescription:
        'Faça parte do time de canais digitais do Banco Horizonte! Buscamos pessoas desenvolvedoras apaixonadas por criar interfaces acessíveis e inclusivas.\n\nNosso escritório possui rampas com inclinação normativa, mesas com ajuste elétrico de altura e equipe interna de intérpretes de Libras para todas as cerimônias ágeis e treinamentos.',
    requirements: [
      'Conhecimentos em HTML, CSS, TypeScript / React ou Flutter',
      'Interesse em diretrizes WCAG e semântica acessível',
      'Vontade de aprender em ambiente colaborativo',
    ],
    benefits: [
      'PLR anual de até 2,2 salários',
      'Vale Refeição + Vale Alimentação (R\$ 1.980 total)',
      'Plano Médico e Odontológico extensivo a dependentes',
      'Bolsa de estudos para graduação, idiomas e certificações',
    ],
    companyIcon: Icons.account_balance_rounded,
    postedTime: 'Há 1 dia',
  ),
  JobOpportunityModel(
    id: 'job_3',
    roleTitle: 'Assistente Administrativo Inclusivo',
    companyName: 'Grupo Viva Saúde',
    neighborhood: 'Pinheiros • São Paulo, SP',
    address: 'Avenida Rebouças, 2315, Pinheiros, São Paulo, SP',
    workModel: 'Presencial',
    salaryRange: 'R\$ 2.900 - R\$ 3.400',
    accessibilityBadges: ['Banheiro Adaptado', 'Vaga Estacionamento PCD', 'Horário Flexível'],
    fullDescription:
        'O Grupo Viva Saúde está contratando Assistente Administrativo para apoiar a gestão de documentos, recepção de parceiros e organização de agendas.\n\nOferecemos infraestrutura 100% adaptada no térreo, banheiros acessíveis amplos, vagas demarcadas ao lado da entrada principal e jornada com horário flexível.',
    requirements: [
      'Ensino médio completo (cursando superior será um diferencial)',
      'Domínio básico do pacote Office ou Google Workspace',
      'Organização e atenção a detalhes',
    ],
    benefits: [
      'Plano de Saúde e Odontológico',
      'Vale Alimentação + Refeitório no local',
      'Fretado adaptado ou Vale Transporte',
      'Gympass / Wellhub',
    ],
    companyIcon: Icons.local_hospital_rounded,
    postedTime: 'Há 2 dias',
  ),
  JobOpportunityModel(
    id: 'job_4',
    roleTitle: 'UX/UI Designer Pleno (Foco WCAG)',
    companyName: 'Estúdio Criativo Nexo',
    neighborhood: 'Bela Vista • São Paulo, SP',
    address: 'Rua Cincinato Braga, 340, Bela Vista, São Paulo, SP',
    workModel: 'Híbrido',
    salaryRange: 'R\$ 6.000 - R\$ 7.200',
    accessibilityBadges: ['Software Assistivo', 'Intérprete de Libras'],
    fullDescription:
        'No Estúdio Criativo Nexo, desenhamos produtos digitais que todas as pessoas conseguem usar com autonomia. Você atuará na pesquisa com usuários, prototipação no Figma e especificação de componentes acessíveis.',
    requirements: [
      'Experiência com Figma e Design Systems',
      'Conhecimento prático em critérios de sucesso da WCAG 2.1 / 2.2',
      'Portfólio com projetos mobile ou web',
    ],
    benefits: [
      'Horário flexível e 3 dias de home office por semana',
      'Cartão de benefícios flexíveis de R\$ 1.400/mês',
      'Budget anual para cursos, eventos e livros',
    ],
    companyIcon: Icons.palette_rounded,
    postedTime: 'Há 2 dias',
  ),
  JobOpportunityModel(
    id: 'job_5',
    roleTitle: 'Engenheiro(a) de Dados Júnior',
    companyName: 'LogiBrasil Transportes',
    neighborhood: 'Barra Funda • São Paulo, SP',
    address: 'Avenida Marquês de São Vicente, 1619, Barra Funda, São Paulo, SP',
    workModel: 'Presencial',
    salaryRange: 'R\$ 5.000 - R\$ 5.800',
    accessibilityBadges: ['Acesso sem Degraus', 'Transporte Fretado Adaptado'],
    fullDescription:
        'Venha atuar na estruturação de pipelines de dados e dashboards analíticos na LogiBrasil! Contamos com transporte fretado adaptado a partir das principais estações de metrô e sede plana sem degraus.',
    requirements: [
      'Lógica de programação em Python e consultas em SQL',
      'Interesse em análise e engenharia de dados',
    ],
    benefits: [
      'Transporte fretado adaptado gratuito',
      'Plano de saúde nacional e seguro de vida',
      'Vale Refeição de R\$ 48/dia',
    ],
    companyIcon: Icons.local_shipping_rounded,
    postedTime: 'Há 3 dias',
  ),
  JobOpportunityModel(
    id: 'job_6',
    roleTitle: 'Especialista em Atendimento ao Cliente',
    companyName: 'Conecta Telecom',
    neighborhood: 'Moema • São Paulo, SP',
    address: 'Avenida Ibirapuera, 2907, Moema, São Paulo, SP',
    workModel: 'Remoto / Híbrido',
    salaryRange: 'R\$ 3.200 - R\$ 3.900',
    accessibilityBadges: ['Kit Home Office Adaptado', 'Legendagem Automática'],
    fullDescription:
        'Atue no suporte consultivo por chat e vídeo com ferramentas de transcrição e legendagem automática em tempo real. A empresa envia todo o kit ergonômico e adaptado diretamente para sua residência.',
    requirements: [
      'Facilidade com atendimento digital via texto ou vídeo',
      'Ensino médio completo',
    ],
    benefits: [
      'Kit Home Office completo + auxílio internet e energia',
      'Vale Alimentação / Refeição',
      'Plano de Carreira estruturado',
    ],
    companyIcon: Icons.headset_mic_rounded,
    postedTime: 'Há 4 dias',
  ),
];
