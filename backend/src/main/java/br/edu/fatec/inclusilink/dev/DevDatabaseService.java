package br.edu.fatec.inclusilink.dev;

import br.edu.fatec.inclusilink.dev.dto.DevDatabaseResponseDto;
import br.edu.fatec.inclusilink.dev.dto.UserCredentialDto;
import br.edu.fatec.inclusilink.entity.*;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.repository.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class DevDatabaseService {

    @PersistenceContext
    private final EntityManager entityManager;

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final FeedRepository feedRepository;
    private final ChatRepository chatRepository;
    private final MessageRepository messageRepository;
    private final NotificationRepository notificationRepository;

    public static final String ADMIN_EMAIL = "admin@inclusilink.com";
    public static final String ADMIN_PASSWORD = "AdminPassword123!";

    public static final String CANDIDATE_EMAIL = "gabriel.silva@exemplo.com";
    public static final String CANDIDATE_PASSWORD = "Candidato123!";

    public static final String COMPANY_EMAIL = "recrutador@inovatech.com.br";
    public static final String COMPANY_PASSWORD = "Empresa123!";

    @Transactional
    public DevDatabaseResponseDto clearDatabase() {
        log.warn("DevDatabaseService: Limpando todas as tabelas do banco de dados...");

        try {
            entityManager.createNativeQuery(
                    "TRUNCATE TABLE tb_comment, tb_message, tb_chat, tb_notification, " +
                    "tb_job_application, tb_job_requirements, tb_job_benefits, tb_job_accessibility_badges, " +
                    "tb_job, tb_feed_posts, tb_feed, tb_post_accessibility_features, tb_post_highlights, " +
                    "tb_post, tb_user, tb_company RESTART IDENTITY CASCADE;"
            ).executeUpdate();
            entityManager.flush();
            entityManager.clear();
        } catch (Exception e) {
            log.warn("Truncate nativo falhou, limpando via Repositories: {}", e.getMessage());
            commentRepository.deleteAll();
            messageRepository.deleteAll();
            chatRepository.deleteAll();
            notificationRepository.deleteAll();
            jobApplicationRepository.deleteAll();
            jobRepository.deleteAll();
            feedRepository.deleteAll();
            postRepository.deleteAll();
            userRepository.deleteAll();
            companyRepository.deleteAll();
        }

        // Cria o usuário Administrador padrão para garantir acesso imediato
        UserEntity admin = createAdminUser();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("usersCount", userRepository.count());
        stats.put("companiesCount", companyRepository.count());
        stats.put("jobsCount", jobRepository.count());
        stats.put("postsCount", postRepository.count());
        stats.put("commentsCount", commentRepository.count());
        stats.put("applicationsCount", jobApplicationRepository.count());
        stats.put("notificationsCount", notificationRepository.count());
        stats.put("chatsCount", chatRepository.count());

        return DevDatabaseResponseDto.builder()
                .status("SUCCESS")
                .message("Banco de dados resetado com sucesso! Usuário administrador recriado.")
                .timestamp(LocalDateTime.now(ZoneOffset.UTC))
                .adminUser(UserCredentialDto.builder()
                        .email(admin.getEmail())
                        .password(ADMIN_PASSWORD)
                        .username(admin.getUsername())
                        .role(admin.getRole().name())
                        .description("Administrador com acesso irrestrito ao sistema")
                        .build())
                .stats(stats)
                .build();
    }

    @Transactional
    public DevDatabaseResponseDto populateDatabase() {
        log.info("DevDatabaseService: Populando banco de dados com dados de mock...");

        // 1. Limpa o banco e recria admin
        clearDatabase();

        // 2. Cria Usuários adicionais
        UserEntity candidate = userRepository.save(UserEntity.builder()
                .username("Gabriel Silva")
                .email(CANDIDATE_EMAIL)
                .password(passwordEncoder.encode(CANDIDATE_PASSWORD))
                .cpf("12345678224")
                .role(RoleName.ROLE_CUSTOMER)
                .cv("Desenvolvedor Mobile e Web focado em Acessibilidade digital (WCAG 2.1). Experiência com Flutter, React e TypeScript.")
                .build());

        UserEntity userMariana = userRepository.save(UserEntity.builder()
                .username("Mariana Costa")
                .email("mariana.costa@exemplo.com")
                .password(passwordEncoder.encode("Mariana123!"))
                .cpf("12345678305")
                .role(RoleName.ROLE_CUSTOMER)
                .cv("UX/UI Designer especializada em sistemas inclusivos e acessíveis.")
                .build());

        UserEntity userLucas = userRepository.save(UserEntity.builder()
                .username("Lucas Andrade")
                .email("lucas.andrade@exemplo.com")
                .password(passwordEncoder.encode("Lucas123!"))
                .role(RoleName.ROLE_CUSTOMER)
                .build());

        // 3. Cria Empresas
        CompanyEntity compInovaTech = companyRepository.save(CompanyEntity.builder()
                .name("InovaTech Soluções")
                .cnpj("10123456000100")
                .email(COMPANY_EMAIL)
                .build());

        CompanyEntity compBanco = companyRepository.save(CompanyEntity.builder()
                .name("Banco Horizonte")
                .cnpj("11123456000165")
                .email("rh@bancohorizonte.com.br")
                .build());

        CompanyEntity compVivaSaude = companyRepository.save(CompanyEntity.builder()
                .name("Grupo Viva Saúde")
                .cnpj("12123456000128")
                .email("vagas@vivasaude.com.br")
                .build());

        CompanyEntity compNexo = companyRepository.save(CompanyEntity.builder()
                .name("Estúdio Criativo Nexo")
                .cnpj("13123456000190")
                .email("ola@estudionexo.com.br")
                .build());

        CompanyEntity compLogiBrasil = companyRepository.save(CompanyEntity.builder()
                .name("LogiBrasil Transportes")
                .cnpj("14123456000153")
                .email("vagas@logibrasil.com.br")
                .build());

        CompanyEntity compConecta = companyRepository.save(CompanyEntity.builder()
                .name("Conecta Telecom")
                .cnpj("15123456000116")
                .email("rh@conectatelecom.com.br")
                .build());

        CompanyEntity compVivaConecta = companyRepository.save(CompanyEntity.builder()
                .name("Viva Conecta")
                .cnpj("16123456000189")
                .email("contato@vivaconecta.com.br")
                .build());

        CompanyEntity compTechNova = companyRepository.save(CompanyEntity.builder()
                .name("TechNova Brasil")
                .cnpj("17123456000141")
                .email("carreiras@technova.com.br")
                .build());

        // Cria Usuário Empresa associado a InovaTech
        UserEntity companyUser = userRepository.save(UserEntity.builder()
                .username("Recrutador InovaTech")
                .email(COMPANY_EMAIL)
                .password(passwordEncoder.encode(COMPANY_PASSWORD))
                .role(RoleName.ROLE_COMPANY)
                .company(compInovaTech)
                .build());

        // 4. Cria Vagas (Jobs)
        JobEntity job1 = jobRepository.save(JobEntity.builder()
                .name("Analista de Suporte e Acessibilidade")
                .type("Efetivo (CLT)")
                .disabilityType("Piso Tátil • Elevador Adaptado • Leitor de Tela")
                .workModel("Híbrido")
                .salaryRange("R$ 3.800 – R$ 4.500")
                .location("Bela Vista • São Paulo, SP")
                .address("Avenida Paulista, 1100, Bela Vista, São Paulo, SP")
                .latitude(-23.5649)
                .longitude(-46.6524)
                .fullDescription("A InovaTech Soluções busca Analista de Suporte e Acessibilidade para atuar no atendimento técnico interno e na validação de acessibilidade dos sistemas corporativos.\n\nO prédio comercial conta com acesso nivelado desde a calçada, piso tátil direcional em todos os andares, elevadores com comando em Braille e aviso sonoro, além de estações de trabalho pré-configuradas com NVDA e JAWS.")
                .startDate(LocalDate.now().minusDays(5))
                .expirationDate(LocalDate.now().plusMonths(2))
                .company(compInovaTech)
                .requirements(new ArrayList<>(List.of(
                        "Experiência ou vivência com suporte técnico de TI ou atendimento ao usuário",
                        "Conhecimento básico em ferramentas de acessibilidade (leitores de tela, alto contraste)",
                        "Boa comunicação e trabalho em equipe"
                )))
                .benefits(new ArrayList<>(List.of(
                        "Vale Refeição / Alimentação de R$ 1.100/mês",
                        "Plano de Saúde e Odontológico sem coparticipação",
                        "Auxílio Transporte ou Estacionamento próprio reservado",
                        "Auxílio Home Office e equipamentos ergonômicos"
                )))
                .accessibilityBadges(new ArrayList<>(List.of("Piso Tátil", "Elevador Adaptado", "Leitor de Tela")))
                .build());

        JobEntity job2 = jobRepository.save(JobEntity.builder()
                .name("Desenvolvedor(a) Front-End Júnior")
                .type("Efetivo (CLT)")
                .disabilityType("Intérprete de Libras • Rampa de Acesso • Mesa Regulável")
                .workModel("Híbrido")
                .salaryRange("R$ 4.600 – R$ 5.400")
                .location("Vila Olímpia • São Paulo, SP")
                .address("Rua Funchal, 418, Vila Olímpia, São Paulo, SP")
                .latitude(-23.5951)
                .longitude(-46.6889)
                .fullDescription("Faça parte do time de canais digitais do Banco Horizonte! Buscamos pessoas desenvolvedoras apaixonadas por criar interfaces acessíveis e inclusivas.\n\nNosso escritório possui rampas com inclinação normativa, mesas com ajuste elétrico de altura e equipe interna de intérpretes de Libras para todas as cerimônias ágeis e treinamentos.")
                .startDate(LocalDate.now().minusDays(3))
                .expirationDate(LocalDate.now().plusMonths(1))
                .company(compBanco)
                .requirements(new ArrayList<>(List.of(
                        "Conhecimentos em HTML, CSS, TypeScript / React ou Flutter",
                        "Interesse em diretrizes WCAG e semântica acessível",
                        "Vontade de aprender em ambiente colaborativo"
                )))
                .benefits(new ArrayList<>(List.of(
                        "PLR anual de até 2,2 salários",
                        "Vale Refeição + Vale Alimentação (R$ 1.980 total)",
                        "Plano Médico e Odontológico extensivo a dependentes",
                        "Bolsa de estudos para graduação, idiomas e certificações"
                )))
                .accessibilityBadges(new ArrayList<>(List.of("Intérprete de Libras", "Rampa de Acesso", "Mesa Regulável")))
                .build());

        jobRepository.save(JobEntity.builder()
                .name("Assistente Administrativo Inclusivo")
                .type("Efetivo (CLT)")
                .disabilityType("Banheiro Adaptado • Vaga Estacionamento PCD")
                .workModel("Presencial")
                .salaryRange("R$ 2.900 – R$ 3.400")
                .location("Pinheiros • São Paulo, SP")
                .address("Avenida Rebouças, 2315, Pinheiros, São Paulo, SP")
                .latitude(-23.5665)
                .longitude(-46.6789)
                .fullDescription("O Grupo Viva Saúde está contratando Assistente Administrativo para apoiar a gestão de documentos, recepção de parceiros e organização de agendas.\n\nOferecemos infraestrutura 100% adaptada no térreo, banheiros acessíveis amplos, vagas demarcadas ao lado da entrada principal e jornada com horário flexível.")
                .startDate(LocalDate.now().minusDays(2))
                .expirationDate(LocalDate.now().plusDays(45))
                .company(compVivaSaude)
                .requirements(new ArrayList<>(List.of(
                        "Ensino médio completo",
                        "Domínio básico do pacote Office ou Google Workspace",
                        "Organização e atenção a detalhes"
                )))
                .benefits(new ArrayList<>(List.of(
                        "Plano de Saúde e Odontológico",
                        "Vale Alimentação + Refeitório no local",
                        "Fretado adaptado ou Vale Transporte"
                )))
                .accessibilityBadges(new ArrayList<>(List.of("Banheiro Adaptado", "Vaga Estacionamento PCD", "Horário Flexível")))
                .build());

        jobRepository.save(JobEntity.builder()
                .name("UX/UI Designer Pleno (Foco WCAG)")
                .type("PJ / CLT")
                .disabilityType("Software Assistivo • Intérprete de Libras")
                .workModel("Híbrido")
                .salaryRange("R$ 6.000 – R$ 7.200")
                .location("Bela Vista • São Paulo, SP")
                .address("Rua Cincinato Braga, 340, Bela Vista, São Paulo, SP")
                .latitude(-23.5698)
                .longitude(-46.6461)
                .fullDescription("No Estúdio Criativo Nexo, desenhamos produtos digitais que todas as pessoas conseguem usar com autonomia. Você atuará na pesquisa com usuários, prototipação no Figma e especificação de componentes acessíveis.")
                .startDate(LocalDate.now().minusDays(1))
                .expirationDate(LocalDate.now().plusMonths(2))
                .company(compNexo)
                .requirements(new ArrayList<>(List.of(
                        "Experiência com Figma e Design Systems",
                        "Conhecimento prático em critérios de sucesso da WCAG 2.1 / 2.2",
                        "Portfólio com projetos mobile ou web"
                )))
                .benefits(new ArrayList<>(List.of(
                        "Horário flexível e 3 dias de home office por semana",
                        "Cartão de benefícios flexíveis de R$ 1.400/mês",
                        "Budget anual para cursos, eventos e livros"
                )))
                .accessibilityBadges(new ArrayList<>(List.of("Software Assistivo", "Intérprete de Libras")))
                .build());

        jobRepository.save(JobEntity.builder()
                .name("Engenheiro(a) de Dados Júnior")
                .type("Efetivo (CLT)")
                .disabilityType("Acesso sem Degraus • Transporte Fretado Adaptado")
                .workModel("Presencial")
                .salaryRange("R$ 5.000 – R$ 5.800")
                .location("Barra Funda • São Paulo, SP")
                .address("Avenida Marquês de São Vicente, 1619, Barra Funda, São Paulo, SP")
                .latitude(-23.5198)
                .longitude(-46.6744)
                .fullDescription("Venha atuar na estruturação de pipelines de dados e dashboards analíticos na LogiBrasil! Contamos com transporte fretado adaptado a partir das principais estações de metrô e sede plana sem degraus.")
                .startDate(LocalDate.now().minusDays(4))
                .expirationDate(LocalDate.now().plusDays(25))
                .company(compLogiBrasil)
                .requirements(new ArrayList<>(List.of(
                        "Lógica de programação em Python e consultas em SQL",
                        "Interesse em análise e engenharia de dados"
                )))
                .benefits(new ArrayList<>(List.of(
                        "Transporte fretado adaptado gratuito",
                        "Plano de saúde nacional e seguro de vida",
                        "Vale Refeição de R$ 48/dia"
                )))
                .accessibilityBadges(new ArrayList<>(List.of("Acesso sem Degraus", "Transporte Fretado Adaptado")))
                .build());

        jobRepository.save(JobEntity.builder()
                .name("Especialista em Atendimento ao Cliente")
                .type("Efetivo (CLT)")
                .disabilityType("Kit Home Office Adaptado • Legendagem Automática")
                .workModel("Remoto")
                .salaryRange("R$ 3.200 – R$ 3.900")
                .location("Remoto • Brasil")
                .address("Avenida Ibirapuera, 2907, Moema, São Paulo, SP")
                .latitude(-23.6062)
                .longitude(-46.6628)
                .fullDescription("Atue no suporte consultivo por chat e vídeo com ferramentas de transcrição e legendagem automática em tempo real. A empresa envia todo o kit ergonômico e adaptado diretamente para sua residência.")
                .startDate(LocalDate.now().minusDays(6))
                .expirationDate(LocalDate.now().plusDays(50))
                .company(compConecta)
                .requirements(new ArrayList<>(List.of(
                        "Experiência com atendimento ou suporte ao cliente",
                        "Boa comunicação escrita e empatia"
                )))
                .benefits(new ArrayList<>(List.of(
                        "Kit completo de home office e tecnologia assistiva",
                        "Auxílio internet e energia elétrica",
                        "Plano de saúde e odontológico"
                )))
                .accessibilityBadges(new ArrayList<>(List.of("Kit Home Office Adaptado", "Legendagem Automática")))
                .build());

        // 5. Cria Candidaturas de exemplo
        jobApplicationRepository.save(JobApplicationEntity.builder()
                .job(job1)
                .candidate(candidate)
                .appliedAt(LocalDateTime.now(ZoneOffset.UTC).minusDays(2))
                .status("ACCEPTED")
                .build());

        jobApplicationRepository.save(JobApplicationEntity.builder()
                .job(job2)
                .candidate(candidate)
                .appliedAt(LocalDateTime.now(ZoneOffset.UTC).minusDays(1))
                .status("PENDING")
                .build());

        // 6. Cria Publicações do Feed com comentários
        PostEntity post1 = postRepository.save(PostEntity.builder()
                .name("Desenvolvedor(a) Mobile Júnior (100% Remoto)")
                .description("Estamos com vagas abertas para pessoas com deficiência no nosso time de produto!")
                .content("Estamos com vagas abertas para pessoas com deficiência no nosso time de produto e engenharia mobile!\n\nNa TechNova Brasil, acreditamos que produtos verdadeiramente acessíveis são construídos por equipes diversas. Você atuará no desenvolvimento do nosso aplicativo em Flutter e React, participando desde a concepção de interfaces acessíveis até a implementação de novas funcionalidades.\n\nOferecemos acompanhamento individualizado com tech leads, budget dedicado para configuração de estação de trabalho ergonômica e tecnologias assistivas, além de horários flexíveis.")
                .tag("Vaga Afirmativa")
                .location("100% Remoto • Brasil")
                .bannerHighlight("Vaga 100% Remota • Trilha de Mentoria Inclusiva")
                .likes(42)
                .author(companyUser)
                .accessibilityFeatures(new ArrayList<>(List.of(
                        "Intérprete de Libras no Processo",
                        "Equipamentos e Softwares Assistivos",
                        "Horário Flexível",
                        "100% Remoto"
                )))
                .highlights(new ArrayList<>(List.of(
                        "Conhecimento básico em Flutter / React e consumo de APIs REST",
                        "Interesse em boas práticas de acessibilidade mobile e web",
                        "Plano de saúde, auxílio home office e bolsa de estudos integral"
                )))
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusHours(2))
                .build());

        commentRepository.save(CommentEntity.builder()
                .post(post1)
                .authorName("Lucas Andrade")
                .authorRole("Desenvolvedor Flutter")
                .text("Que iniciativa incrível! O processo seletivo conta com intérprete de Libras?")
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusHours(1))
                .build());

        commentRepository.save(CommentEntity.builder()
                .post(post1)
                .authorName("TechNova Brasil")
                .authorRole("Empresa Parceira")
                .text("Sim, Lucas! Todas as etapas contam com suporte completo em Libras e adaptações personalizadas.")
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusMinutes(45))
                .build());

        PostEntity post2 = postRepository.save(PostEntity.builder()
                .name("Primeiro mês na nova equipe pelo InclusiLink!")
                .description("Muito feliz em compartilhar que completei meu primeiro mês liderando o design system acessível da equipe.")
                .content("Muito feliz em compartilhar que completei meu primeiro mês liderando o design system acessível da equipe!\n\nConsegui essa oportunidade através das conexões aqui do InclusiLink. Durante essas primeiras quatro semanas, revisamos toda a paleta de contraste do aplicativo, padronizamos a navegação por teclado e leitores de tela, e criamos diretrizes claras para que todos os novos componentes já nasçam inclusivos.\n\nAgradeço demais a comunidade pelo apoio durante o processo seletivo!")
                .tag("Conquista")
                .location("Híbrido • Curitiba, PR")
                .bannerHighlight("Design Acessível • Inclusão na Prática")
                .likes(89)
                .author(userMariana)
                .accessibilityFeatures(new ArrayList<>(List.of(
                        "Design System WCAG AAA",
                        "Cultura Inclusiva",
                        "Comunidade Acessível"
                )))
                .highlights(new ArrayList<>(List.of(
                        "Revisão completa de contraste e tipografia escalável",
                        "Testes de usabilidade com usuários de tecnologias assistivas",
                        "Mentoria aberta para novos designers da comunidade InclusiLink"
                )))
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusHours(4))
                .build());

        commentRepository.save(CommentEntity.builder()
                .post(post2)
                .authorName("Beatriz Lima")
                .authorRole("Product Manager")
                .text("Parabéns, Mari! Seu trabalho em acessibilidade é inspirador!")
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusHours(3))
                .build());

        // 7. Cria Notificações de teste para o Gabriel
        notificationRepository.save(NotificationEntity.builder()
                .userId(candidate.getId())
                .title("Entrevista Agendada com Intérprete de Libras")
                .message("A InovaTech Soluções confirmou sua entrevista técnica para amanhã às 14h com suporte completo de acessibilidade.")
                .category("Candidatura")
                .iconType("video")
                .isUnread(true)
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusMinutes(15))
                .build());

        notificationRepository.save(NotificationEntity.builder()
                .userId(candidate.getId())
                .title("Nova vaga compatível a 1,2 km de você")
                .message("A vaga \"Analista de Suporte e Acessibilidade\" corresponde às suas preferências de inclusão.")
                .category("Vaga Próxima")
                .iconType("work")
                .isUnread(true)
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusHours(1))
                .build());

        notificationRepository.save(NotificationEntity.builder()
                .userId(candidate.getId())
                .title("Mariana Costa comentou na sua publicação")
                .message("\"Excelente iniciativa! Compartilhei com a equipe de design acessível.\"")
                .category("Comunidade")
                .iconType("comment")
                .isUnread(false)
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusHours(3))
                .build());

        notificationRepository.save(NotificationEntity.builder()
                .userId(candidate.getId())
                .title("Seu perfil foi visualizado por 6 recrutadores")
                .message("Empresas parceiras do InclusiLink visitaram seu currículo acessível nesta semana.")
                .category("Perfil")
                .iconType("eye")
                .isUnread(false)
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusDays(1))
                .build());

        // Notificações para o recrutador da InovaTech
        notificationRepository.save(NotificationEntity.builder()
                .userId(companyUser.getId())
                .title("Novo candidato inscrito na vaga")
                .message("Gabriel Souza se candidatou para a vaga 'Desenvolvedor Fullstack Acessível'.")
                .category("Candidatura")
                .iconType("work")
                .isUnread(true)
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusMinutes(20))
                .build());

        notificationRepository.save(NotificationEntity.builder()
                .userId(companyUser.getId())
                .title("Empresa verificada com sucesso")
                .message("Sua organização InovaTech Soluções Inclusivas recebeu o selo de acessibilidade institucional.")
                .category("Empresa")
                .iconType("celebration")
                .isUnread(true)
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusHours(2))
                .build());

        // Notificações para o administrador
        UserEntity admin = userRepository.findByEmail(ADMIN_EMAIL).orElse(null);
        if (admin != null) {
            notificationRepository.save(NotificationEntity.builder()
                    .userId(admin.getId())
                    .title("Painel do Sistema Ativo")
                    .message("O sistema InclusiLink está operacional com novas empresas parceiras e vagas inclusivas.")
                    .category("Sistema")
                    .iconType("bell")
                    .isUnread(true)
                    .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusMinutes(5))
                    .build());
        }

        // 8. Cria Chat e Mensagens entre Gabriel e Recrutador InovaTech
        ChatEntity chat = chatRepository.save(ChatEntity.builder()
                .user1(candidate)
                .user2(companyUser)
                .status("ACTIVE")
                .createdAt(LocalDateTime.now(ZoneOffset.UTC).minusDays(1))
                .build());

        messageRepository.save(MessageEntity.builder()
                .chat(chat)
                .sender(companyUser)
                .content("Olá Gabriel! Vimos sua candidatura para Analista de Suporte e Acessibilidade e gostamos muito do seu perfil. Podemos agendar uma conversa?")
                .sentAt(LocalDateTime.now(ZoneOffset.UTC).minusMinutes(30))
                .build());

        messageRepository.save(MessageEntity.builder()
                .chat(chat)
                .sender(candidate)
                .content("Olá! Muito obrigado pelo retorno. Com certeza, estou disponível!")
                .sentAt(LocalDateTime.now(ZoneOffset.UTC).minusMinutes(10))
                .build());

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("usersCount", userRepository.count());
        stats.put("companiesCount", companyRepository.count());
        stats.put("jobsCount", jobRepository.count());
        stats.put("postsCount", postRepository.count());
        stats.put("commentsCount", commentRepository.count());
        stats.put("applicationsCount", jobApplicationRepository.count());
        stats.put("notificationsCount", notificationRepository.count());
        stats.put("chatsCount", chatRepository.count());
        stats.put("messagesCount", messageRepository.count());

        return DevDatabaseResponseDto.builder()
                .status("SUCCESS")
                .message("Banco de dados populado com sucesso com todos os dados dos mocks!")
                .timestamp(LocalDateTime.now(ZoneOffset.UTC))
                .adminUser(UserCredentialDto.builder()
                        .email(ADMIN_EMAIL)
                        .password(ADMIN_PASSWORD)
                        .username("Admin InclusiLink")
                        .role("ROLE_ADMIN")
                        .description("Administrador do sistema")
                        .build())
                .candidateUser(UserCredentialDto.builder()
                        .email(CANDIDATE_EMAIL)
                        .password(CANDIDATE_PASSWORD)
                        .username(candidate.getUsername())
                        .role(candidate.getRole().name())
                        .description("Candidato PCD de teste com candidaturas e notificações")
                        .build())
                .companyUser(UserCredentialDto.builder()
                        .email(COMPANY_EMAIL)
                        .password(COMPANY_PASSWORD)
                        .username(companyUser.getUsername())
                        .role(companyUser.getRole().name())
                        .description("Recrutador de empresa com vagas cadastradas")
                        .build())
                .stats(stats)
                .build();
    }

    private UserEntity createAdminUser() {
        return userRepository.save(UserEntity.builder()
                .username("Admin InclusiLink")
                .email(ADMIN_EMAIL)
                .password(passwordEncoder.encode(ADMIN_PASSWORD))
                .cpf("12345678143")
                .role(RoleName.ROLE_ADMINISTRATOR)
                .build());
    }
}
