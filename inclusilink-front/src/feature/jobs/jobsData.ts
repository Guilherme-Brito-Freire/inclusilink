import type { JobItem } from "../../types";

export const jobs: JobItem[] = [
  {
    id: "job_1",
    co: "IT",
    company: "InovaTech Soluções",
    time: "Hoje",
    title: "Analista de Suporte e Acessibilidade",
    place: "Bela Vista • São Paulo, SP",
    address: "Avenida Paulista, 1100, Bela Vista, São Paulo, SP",
    mode: "Híbrido",
    salary: "R$ 3.800 – R$ 4.500",
    note: "Piso Tátil • Elevador Adaptado • Leitor de Tela",
    accessibilityBadges: ["Piso Tátil", "Elevador Adaptado", "Leitor de Tela"],
    fullDescription:
      "A InovaTech Soluções busca Analista de Suporte e Acessibilidade para atuar no atendimento técnico interno e na validação de acessibilidade dos sistemas corporativos.\n\nO prédio comercial conta com acesso nivelado desde a calçada, piso tátil direcional em todos os andares, elevadores com comando em Braille e aviso sonoro, além de estações de trabalho pré-configuradas com NVDA e JAWS.",
    requirements: [
      "Experiência ou vivência com suporte técnico de TI ou atendimento ao usuário",
      "Conhecimento básico em ferramentas de acessibilidade (leitores de tela, alto contraste)",
      "Boa comunicação e trabalho em equipe",
    ],
    benefits: [
      "Vale Refeição / Alimentação de R$ 1.100/mês",
      "Plano de Saúde e Odontológico sem coparticipação",
      "Auxílio Transporte ou Estacionamento próprio reservado",
      "Auxílio Home Office e equipamentos ergonômicos",
    ],
    coordinates: { lat: -23.5649, lng: -46.6524 },
  },
  {
    id: "job_2",
    co: "BH",
    company: "Banco Horizonte",
    time: "Há 1 dia",
    title: "Desenvolvedor(a) Front-End Júnior",
    place: "Vila Olímpia • São Paulo, SP",
    address: "Rua Funchal, 418, Vila Olímpia, São Paulo, SP",
    mode: "Híbrido",
    salary: "R$ 4.600 – R$ 5.400",
    note: "Intérprete de Libras • Rampa de Acesso • Mesa Regulável",
    accessibilityBadges: ["Intérprete de Libras", "Rampa de Acesso", "Mesa Regulável"],
    fullDescription:
      "Faça parte do time de canais digitais do Banco Horizonte! Buscamos pessoas desenvolvedoras apaixonadas por criar interfaces acessíveis e inclusivas.\n\nNosso escritório possui rampas com inclinação normativa, mesas com ajuste elétrico de altura e equipe interna de intérpretes de Libras para todas as cerimônias ágeis e treinamentos.",
    requirements: [
      "Conhecimentos em HTML, CSS, TypeScript / React ou Flutter",
      "Interesse em diretrizes WCAG e semântica acessível",
      "Vontade de aprender em ambiente colaborativo",
    ],
    benefits: [
      "PLR anual de até 2,2 salários",
      "Vale Refeição + Vale Alimentação (R$ 1.980 total)",
      "Plano Médico e Odontológico extensivo a dependentes",
      "Bolsa de estudos para graduação, idiomas e certificações",
    ],
    coordinates: { lat: -23.5951, lng: -46.6889 },
  },
  {
    id: "job_3",
    co: "VS",
    company: "Grupo Viva Saúde",
    time: "Há 2 dias",
    title: "Assistente Administrativo Inclusivo",
    place: "Pinheiros • São Paulo, SP",
    address: "Avenida Rebouças, 2315, Pinheiros, São Paulo, SP",
    mode: "Presencial",
    salary: "R$ 2.900 – R$ 3.400",
    note: "Banheiro Adaptado • Vaga Estacionamento PCD",
    accessibilityBadges: ["Banheiro Adaptado", "Vaga Estacionamento PCD", "Horário Flexível"],
    fullDescription:
      "O Grupo Viva Saúde está contratando Assistente Administrativo para apoiar a gestão de documentos, recepção de parceiros e organização de agendas.\n\nOferecemos infraestrutura 100% adaptada no térreo, banheiros acessíveis amplos, vagas demarcadas ao lado da entrada principal e jornada com horário flexível.",
    requirements: [
      "Ensino médio completo (cursando superior será um diferencial)",
      "Domínio básico do pacote Office ou Google Workspace",
      "Organização e atenção a detalhes",
    ],
    benefits: [
      "Plano de Saúde e Odontológico",
      "Vale Alimentação + Refeitório no local",
      "Fretado adaptado ou Vale Transporte",
      "Gympass / Wellhub",
    ],
    coordinates: { lat: -23.5665, lng: -46.6789 },
  },
  {
    id: "job_4",
    co: "NX",
    company: "Estúdio Criativo Nexo",
    time: "Há 2 dias",
    title: "UX/UI Designer Pleno (Foco WCAG)",
    place: "Bela Vista • São Paulo, SP",
    address: "Rua Cincinato Braga, 340, Bela Vista, São Paulo, SP",
    mode: "Híbrido",
    salary: "R$ 6.000 – R$ 7.200",
    note: "Software Assistivo • Intérprete de Libras",
    accessibilityBadges: ["Software Assistivo", "Intérprete de Libras"],
    fullDescription:
      "No Estúdio Criativo Nexo, desenhamos produtos digitais que todas as pessoas conseguem usar com autonomia. Você atuará na pesquisa com usuários, prototipação no Figma e especificação de componentes acessíveis.",
    requirements: [
      "Experiência com Figma e Design Systems",
      "Conhecimento prático em critérios de sucesso da WCAG 2.1 / 2.2",
      "Portfólio com projetos mobile ou web",
    ],
    benefits: [
      "Horário flexível e 3 dias de home office por semana",
      "Cartão de benefícios flexíveis de R$ 1.400/mês",
      "Budget anual para cursos, eventos e livros",
    ],
    coordinates: { lat: -23.5698, lng: -46.6461 },
  },
  {
    id: "job_5",
    co: "LB",
    company: "LogiBrasil Transportes",
    time: "Há 3 dias",
    title: "Engenheiro(a) de Dados Júnior",
    place: "Barra Funda • São Paulo, SP",
    address: "Avenida Marquês de São Vicente, 1619, Barra Funda, São Paulo, SP",
    mode: "Presencial",
    salary: "R$ 5.000 – R$ 5.800",
    note: "Acesso sem Degraus • Transporte Fretado Adaptado",
    accessibilityBadges: ["Acesso sem Degraus", "Transporte Fretado Adaptado"],
    fullDescription:
      "Venha atuar na estruturação de pipelines de dados e dashboards analíticos na LogiBrasil! Contamos com transporte fretado adaptado a partir das principais estações de metrô e sede plana sem degraus.",
    requirements: [
      "Lógica de programação em Python e consultas em SQL",
      "Interesse em análise e engenharia de dados",
    ],
    benefits: [
      "Transporte fretado adaptado gratuito",
      "Plano de saúde nacional e seguro de vida",
      "Vale Refeição de R$ 48/dia",
    ],
    coordinates: { lat: -23.5198, lng: -46.6744 },
  },
  {
    id: "job_6",
    co: "CT",
    company: "Conecta Telecom",
    time: "Há 4 dias",
    title: "Especialista em Atendimento ao Cliente",
    place: "Moema • São Paulo, SP",
    address: "Avenida Ibirapuera, 2907, Moema, São Paulo, SP",
    mode: "Remoto",
    salary: "R$ 3.200 – R$ 3.900",
    note: "Kit Home Office Adaptado • Legendagem Automática",
    accessibilityBadges: ["Kit Home Office Adaptado", "Legendagem Automática"],
    fullDescription:
      "Atue no suporte consultivo por chat e vídeo com ferramentas de transcrição e legendagem automática em tempo real. A empresa envia todo o kit ergonômico e adaptado diretamente para sua residência.",
    requirements: [
      "Facilidade com atendimento digital via texto ou vídeo",
      "Ensino médio completo",
    ],
    benefits: [
      "Kit Home Office completo + auxílio internet e energia",
      "Vale Alimentação / Refeição",
      "Plano de Carreira estruturado",
    ],
    coordinates: { lat: -23.6085, lng: -46.6661 },
  },
];

export const kExploreFilters = [
  "Mais próximas",
  "Até 5 km",
  "Híbrido",
  "Presencial",
  "Remoto",
  "Libras",
  "Cadeirante",
];

export const filters = [
  "Todas as vagas",
  "Remotas",
  "Híbridas",
  "Presenciais",
  "Primeiro emprego",
];

export const filterMap: Record<string, string | null> = {
  "Todas as vagas": null,
  Remotas: "Remoto",
  Híbridas: "Híbrido",
  Presenciais: "Presencial",
  "Primeiro emprego": "__none__",
};
