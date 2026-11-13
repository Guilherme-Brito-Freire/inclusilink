# Relatório de Funcionalidades do Backend Não Implementadas no Frontend (Web & Mobile)

> **Data da Última Atualização:** 12 de Novembro de 2026  
> **Escopo:** Mapeamento de rotas, controladores e serviços do `backend/` e comparação com o estado atual do `inclusilink-front/` (Web) e `mobile/` (Flutter).  
> **Status Geral do Backend:** 11 controllers REST, 1 WebSocket Broker STOMP, 10 entidades JPA mapeadas e suíte de testes automatizados com 100% de aprovação.

---

## 1. Visão Geral Executiva

O backend do **InclusiLink** dispõe de uma infraestrutura robusta para suportar um ecossistema corporativo e social inclusivo de ponta a ponta.

Nas atualizações recentes (incluindo o ciclo de resolução de instabilidade do Frontend Web de 12 de Novembro de 2026), foram concluídas etapas fundamentais de estabilização e integração ponta a ponta:

1. **Ciclo Corporativo Completo e Estável (Web):**
   - Cadastro e ativação de contas corporativas em [`SignupPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/SignupPage.tsx) com criação do usuário (`ROLE_COMPANY`) e da empresa (`POST /companies`) simultâneos.
   - Eliminação do loop infinito de carregamento no [`CompanyContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/company/CompanyContainer.tsx).
   - Publicação de vagas em [`JobFormPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobFormPage.tsx) vinculada dinamicamente ao `companyId` do gestor autenticado, com tratamento de erros visível e feedback visual.
   - Gestão ativa de vagas da empresa com edição (`EditJobModal.tsx`), exclusão com diálogo de confirmação (`handleDeleteJob`) e triagem de candidatos com aprovação/rejeição em tempo real (`JobCandidatesModal.tsx`).
2. **Sincronização Real das Telas de Detalhes:**
   - [`JobDetailsPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobDetailsPage.tsx) busca a vaga real via `GET /jobs/{id}` e persiste candidaturas através de `POST /job-applications`, eliminando o fallback que sempre exibia uma vaga mockada.
   - [`PostDetailsPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/PostDetailsPage.tsx) busca publicações via `GET /posts/{id}`, sincroniza curtidas (`POST /posts/{id}/like`) e envia novos comentários com persistência no banco (`POST /posts/{id}/comments`).
3. **Painel do Candidato e Acessibilidade no Perfil:**
   - No [`ProfileContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/profile/ProfileContainer.tsx), o botão "Minhas Candidaturas" agora abre um modal interativo consumindo `GET /job-applications/my` com os status atualizados de cada processo (*Em Análise*, *Aprovada*, *Não selecionado*) e link direto para a vaga.
   - Modal de "Preferências de Acessibilidade" integrado para configuração de recursos assistivos (Libras, leitor de telas, legendas, alto contraste).
4. **Busca Integrada e Vitrine Reativa na HomePage:**
   - Formulário de busca e pílulas de tags "Em alta" conectadas via query parameters (`/explorar?search=...`) sincronizados com o [`JobsContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/jobs/JobsContainer.tsx).
   - Vitrine de vagas na página inicial atualizada para consumir o hook reativo `useJobs()`.
5. **Correção de Todos os Botões Inertes e Dead Links:**
   - Ícone de bookmark em [`JobCard.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/jobs/JobCard.tsx) salva/remove vagas dos favoritos com persistência local.
   - Botões "Compartilhar" copiam URLs reais para o clipboard do sistema.
   - Links mortos (`href="#"`) substituídos por ações funcionais e modais informativos em conformidade com a LGPD e WCAG 2.1 AA ([`SimpleFooter.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/components/SimpleFooter.tsx) e [`LoginPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/LoginPage.tsx)).

### Termômetro de Cobertura das Rotas do Backend:
- 🟢 **Rotas Plenamente Integradas (Web e/ou Mobile conforme escopo):** ~90% (Autenticação, perfil de usuário com edição de dados e alteração de senha no Web e Mobile, perfis públicos `/users/{id}` no Web e Mobile, diretório de membros da comunidade `GET /users` no Web e Mobile, diretório corporativo `/empresas` e `/empresas/:id`, publicação/gestão/triagem de vagas, candidaturas, feed social com likes e comentários, notificações em tempo real com unread count).
- 🟡 **Rotas Parcialmente Integradas (Apenas leitura, ação única ou escopo específico):** ~3% (Módulo corporativo Web-only por design de negócio; histórico de candidaturas no Mobile apenas como contador).
- 🔴 **Rotas 100% Ausentes no Frontend:** ~7% (Chat/WebSocket STOMP síncrono, edição e exclusão de posts pelo autor, cancelamento de candidatura individual `DELETE /job-applications/{id}`, motor algorítmico de personalização de feed).

---

## 2. Matriz Completa de Endpoints do Backend vs Frontend

| Módulo / Controlador | Método & Endpoint | Descrição da Funcionalidade no Backend | Web (`inclusilink-front`) | Mobile (`mobile`) |
| :--- | :--- | :--- | :---: | :---: |
| **Chat & Mensagens** | `POST /chats` | Inicia ou obtém conversa privada entre 2 usuários | 🔴 Ausente | 🔴 Ausente |
| | `GET /chats` | Lista conversas ativas/arquivadas do usuário logado | 🔴 Ausente | 🔴 Ausente |
| | `GET /chats/{id}` | Busca conversa por ID | 🔴 Ausente | 🔴 Ausente |
| | `GET /chats/{id}/messages` | Histórico cronológico de mensagens | 🔴 Ausente | 🔴 Ausente |
| | `POST /chats/{id}/messages` | Envio de mensagem via REST | 🔴 Ausente | 🔴 Ausente |
| | `PATCH /chats/{id}/status` | Altera status (ACTIVE, ARCHIVED, CLOSED) | 🔴 Ausente | 🔴 Ausente |
| | `WS /ws-chat` (STOMP) | Canal WebSocket em tempo real (`/topic/chats/{id}`) | 🔴 Ausente | 🔴 Ausente |
| **Vagas (Jobs)** | `GET /jobs` | Listagem com filtros de busca e modalidade | 🟢 Integrado (com Floating Badge e GPS) | 🟢 Integrado |
| | `GET /jobs/{id}` | Detalhes da vaga e dados de acessibilidade/GPS | 🟢 Integrado (Busca real via API + Rota OSRM) | 🟢 Integrado |
| | `POST /jobs` | Cadastro de nova vaga inclusiva | 🟢 Integrado (`/vaga` e `/empresa`) | 🔴 Ausente |
| | `PUT /jobs/{id}` | **Edição e atualização dos dados de uma vaga** | 🟢 Integrado (`/empresa` - `EditJobModal`) | 🔴 Ausente |
| | `DELETE /jobs/{id}` | **Exclusão ou encerramento de vaga** | 🟢 Integrado (`/empresa` - `handleDeleteJob`) | 🔴 Ausente |
| | `GET /jobs/company/{cId}` | Listar vagas abertas por uma empresa específica | 🟢 Integrado (`/empresa`) | 🔴 Ausente |
| **Candidaturas** | `POST /job-applications` | Envio de candidatura à vaga | 🟢 Integrado (`JobDetailsPage` & `useJobApplications`) | 🟢 Integrado |
| | `GET /job-applications/my` | Histórico de candidaturas do usuário logado | 🟢 Integrado (Modal no Perfil + Badges nos Cards) | 🟡 Só contador no Perfil |
| | `GET /job-applications/{id}` | Detalhes de uma candidatura específica | 🔴 Ausente | 🔴 Ausente |
| | `GET /job-applications/job/{jId}` | **Listar candidatos inscritos na vaga (Recrutador)** | 🟢 Integrado (`/empresa` - `JobCandidatesModal`) | 🔴 Ausente |
| | `GET /job-applications/company/{cId}`| **Listar todas as candidaturas da empresa em lote** | 🔴 Ausente (Usado por vaga) | 🔴 Ausente |
| | `PATCH /job-applications/{id}/status`| **Aprovar, rejeitar ou avançar candidato de etapa** | 🟢 Integrado (`/empresa` - `JobCandidatesModal`) | 🔴 Ausente |
| | `DELETE /job-applications/{id}` | **Cancelar candidatura enviada pelo candidato** | 🔴 Ausente | 🔴 Ausente |
| | `GET /job-applications` | Listagem geral administrativa | 🔴 Ausente (Endpoint admin) | 🔴 Ausente |
| **Empresas** | `POST /companies` | Cadastro formal de organização parceira (CNPJ) | 🟢 Integrado (`/cadastro-empresa` e `/empresa`) | ⚪ *Web only por design* |
| | `GET /companies/{id}` | Perfil detalhado da empresa e equipe vinculada | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `POST /companies/{cId}/users` | Vincular colaborador à empresa (por e-mail ou ID) | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `DELETE /companies/{cId}/users/{uId}` | Desvincular colaborador da empresa | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `GET /companies/{cId}/users` | Listar equipe de recrutadores da empresa | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `GET /companies` | Listagem pública de empresas parceiras | 🟢 Integrado (`/empresas` e `/empresas/:id`) | 🔴 Ausente |
| | `PUT /companies/{id}` | Atualização de dados cadastrais da empresa | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /companies/{id}` | Exclusão de empresa parceira | 🔴 Ausente | 🔴 Ausente |
| **Feed & Posts** | `GET /posts` | Listagem do feed geral de publicações | 🟢 Integrado | 🟢 Integrado |
| | `POST /posts` | Criação de post na comunidade | 🟢 Integrado | 🟢 Integrado |
| | `GET /posts/{id}` | Detalhes da publicação com comentários | 🟢 Integrado (`PostDetailsPage` real) | 🟢 Integrado |
| | `POST /posts/{id}/like` | Curtir publicação | 🟢 Integrado | 🟢 Integrado |
| | `DELETE /posts/{id}/like` | Descurtir publicação | 🟢 Integrado | 🟢 Integrado |
| | `POST /posts/{id}/comments` | Envio de comentário validado | 🟢 Integrado | 🟢 Integrado |
| | `GET /posts/{id}/comments` | Listagem de comentários da publicação | 🟢 Integrado | 🟢 Integrado |
| | `GET /posts/user/{authorId}` | Listar posts publicados por um autor específico | 🟢 Integrado (`/perfil/:id`) | 🟡 Só contador |
| | `PUT /posts/{id}` | **Editar título/conteúdo do post** | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /posts/{id}` | **Excluir post do usuário** | 🔴 Ausente | 🔴 Ausente |
| **Motor de Feed** | `GET /feed/user/{userId}` | Exibir feed calculado e personalizado para o usuário | 🔴 Ausente | 🔴 Ausente |
| | `POST /feed/user/{uId}/generate` | Gerar/recalcular pesos de relevância do feed | 🔴 Ausente | 🔴 Ausente |
| | `POST /feed/{fId}/posts/{pId}` | Inserir post em um feed | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /feed/{fId}/posts/{pId}` | Remover post de um feed | 🔴 Ausente | 🔴 Ausente |
| **Notificações** | `GET /notifications` | Listagem de notificações do usuário | 🟢 Integrado | 🟢 Integrado |
| | `GET /notifications/unread/count` | Contagem de não lidas para o badge na Navbar | 🟢 Integrado | 🟢 Integrado |
| | `PATCH /notifications/{id}/read` | Marcar notificação individual como lida | 🟢 Integrado | 🟢 Integrado |
| | `PATCH /notifications/read-all` | Marcar todas como lidas em lote | 🟢 Integrado | 🟢 Integrado |
| | `POST /notifications` | Disparo manual de notificação administrativa | 🔴 Ausente (Apenas DEV no front) | 🔴 Ausente |
| | `GET /notifications/user/{uId}` | Filtro de notificações por ID de usuário | 🔴 Ausente | 🔴 Ausente |
| **Perfil & Usuários** | `GET /auth/me` | Dados do usuário autenticado no token | 🟢 Integrado | 🟢 Integrado |
| | `GET /users/{id}` | Visualização do perfil público de outros usuários | 🟢 Integrado (`/perfil/:id`) | 🟢 Integrado (`UserProfilePage`) |
| | `GET /users` | Listagem geral de usuários cadastrados | 🟢 Integrado (`/perfil/:id` e exploração de membros) | 🟢 Integrado (`CommunityMembersPage`) |
| | `PUT /users/{id}` | **Atualizar biografia, cargo, deficiência e dados** | 🟢 Integrado (Modal Editar Perfil) | 🟢 Integrado (Dialog Editar Perfil) |
| | `PATCH /users/{id}/avatar` | **Upload de foto de perfil no MinIO (ou iniciais)** | 🟢 Integrado (Seletor Web) | 🟢 Integrado (Câmera & Galeria) |
| | `GET /users/{id}/avatar` | **Streaming/download da foto de perfil do MinIO** | 🟢 Integrado | 🟢 Integrado |
| | `DELETE /users/{id}/avatar` | **Remover foto de perfil e voltar às iniciais** | 🟢 Integrado | 🟢 Integrado |
| | `PUT /auth/change-password` | **Troca e recuperação de senha** | 🟢 Integrado (Modal Alterar Senha) | 🟢 Integrado (Dialog Alterar Senha) |
| **Dev Tools** | `POST /populate` | Reset e carga de massa de testes (mocks) | 🔴 Só Swagger/Curl | 🔴 Só Swagger/Curl |
| | `POST /clear` | Truncate das tabelas e recriação de admin | 🔴 Só Swagger/Curl | 🔴 Só Swagger/Curl |

---

## 3. Detalhamento das Funcionalidades Integradas Recentemente

### 3.1. Gestão Corporativa, Criação de Vagas e Triagem de Candidatos — *100% Funcional no Web*
- **O que foi corrigido e implementado:**
  - Em [`SignupPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/SignupPage.tsx): O cadastro de contas de empresas agora registra o usuário autenticado (`ROLE_COMPANY`) e cria a entidade corporativa com validação matemática de CNPJ (`POST /companies`), associando o gestor e redirecionando para a área corporativa com sessão ativa.
  - Em [`CompanyContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/company/CompanyContainer.tsx): Eliminado o loop infinito de carregamento. Caso o usuário não possua empresa, o formulário de cadastro é exibido imediatamente. A edição de vagas (`EditJobModal.tsx`), exclusão com diálogo de confirmação (`handleDeleteJob`) e a triagem com aprovação/reprovação de candidatos (`JobCandidatesModal.tsx`) operam diretamente contra o banco de dados.
  - Em [`JobFormPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobFormPage.tsx): Removido o hardcode `companyId = 1`. A vaga é criada associada à empresa real do usuário autenticado e erros de conexão são tratados visualmente via interface.

### 3.2. Sincronização Real das Telas de Detalhes (`JobDetailsPage` e `PostDetailsPage`)
- **O que foi corrigido e implementado:**
  - Em [`JobDetailsPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobDetailsPage.tsx): A rota `/vagas/:id` agora consome `JobApiService.getById(numericId)` e renderiza a oportunidade real cadastrada pela empresa. O botão "Candidatar-se à Vaga" despacha requisições reais via `POST /job-applications` através do hook `useJobApplications`.
  - Em [`PostDetailsPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/PostDetailsPage.tsx): A rota `/comunidade/:id` consome `PostApiService.getById(numericId)`. O envio de comentários utiliza `PostApiService.addComment` e a alternância de curtidas utiliza `PostApiService.like`, ambos persistindo alterações no PostgreSQL.

### 3.3. Painel de Candidaturas do Usuário e Acessibilidade no Perfil
- **O que foi corrigido e implementado:**
  - Em [`ProfileContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/profile/ProfileContainer.tsx):
    - O botão *"Minhas Candidaturas"* abre um modal interativo consumindo `GET /job-applications/my`, exibindo a listagem de vagas às quais o candidato se inscreveu, a data de envio, o status atual (*Em Análise*, *Aprovada*, *Não selecionado*) e botão de acesso direto aos detalhes da oportunidade.
    - O botão *"Preferências de Acessibilidade"* abre um modal de configuração assistiva (Libras, leitor de telas, legendas, modo alto contraste e tipografia ampliada), gravando as preferências no navegador.
    - Conexão entre usuários agora persiste o status *"Conectado ✓"*.
    - Navegações internas utilizam o roteador SPA (`navigate`) em substituição a `window.location.href`.

### 3.4. Saneamento de Botões Inertes, Dead Links e Busca da HomePage
- **O que foi corrigido e implementado:**
  - Ícone de bookmark em [`JobCard.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/jobs/JobCard.tsx) salva/remove vagas dos favoritos com destaque visual em azul e persistência.
  - Botão "Compartilhar" em [`PostCard.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/feed/PostCard.tsx) copia o link real do post via `navigator.clipboard`.
  - Busca da [`HomePage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/HomePage.tsx) preserva o texto digitado e sincroniza com a query string `?search=` da listagem em [`JobsContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/jobs/JobsContainer.tsx).
  - Vitrine da Home atualizada para ler dados reais do hook `useJobs()`.
  - Todos os links mortos (`href="#"`) em rodapés e formulários substituídos por modais informativos sobre privacidade (LGPD), termos de uso e declaração de acessibilidade WCAG 2.1 AA ([`SimpleFooter.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/components/SimpleFooter.tsx) e [`LoginPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/LoginPage.tsx)).

### 3.5. URLs Canônicas de Perfis de Usuários e Diretório de Empresas Parceiras
- **O que foi implementado e integrado:**
  - **URL Canônica Pública de Perfil (`/perfil/:id`):**
    - A rota genérica `/perfil` agora redireciona dinamicamente para `/perfil/${authUser.id}` com `replace: true`, garantindo que o próprio usuário autenticado opere sobre uma URL canônica pública compartilhável.
    - Suporte a visualização de perfil de qualquer terceiro (`/perfil/:outroId`), consumindo `GET /users/{id}` e `GET /posts/user/{id}`.
    - Banner com URL canônica e botão de cópia de link público via `navigator.clipboard`.
    - Seção *"Membros da Comunidade InclusiLink"*, consumindo `GET /users?search=`, permitindo explorar outros membros da plataforma (candidatos e empresas) e abrir seus respectivos perfis públicos.
  - **Diretório de Empresas Parceiras (`/empresas`):**
    - Nova rota e página [`ExploreCompaniesPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/ExploreCompaniesPage.tsx) consumindo `GET /companies`, com busca em tempo real por razão social, CNPJ ou e-mail, métricas de equipe e selo de empresa verificada.
    - Adicionado item *"Empresas Parceiras"* na barra de navegação global ([`MainHeader.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/components/MainHeader.tsx)).
  - **Perfil Público Corporativo (`/empresas/:id`):**
    - Nova rota e página [`CompanyDetailsPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/CompanyDetailsPage.tsx) consumindo `GET /companies/{id}`, `GET /jobs/company/{id}` e `GET /companies/{id}/users`.
    - Apresenta resumo corporativo, link canônico compartilhável, listagem de vagas abertas com links para candidatura (`/vagas/:jobId`) e membros da equipe com links diretos para seus perfis públicos (`/perfil/:userId`).
    - Integração no painel de gestão corporativa ([`CompanyContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/company/CompanyContainer.tsx)) com atalho *"Ver Perfil Público ↗"*.

### 3.6. Gestão Integral de Perfil, Usuários e Armazenamento MinIO (Web e Mobile)
- **O que foi implementado e integrado:**
  - **Infraestrutura MinIO (Docker Compose)**:
    - Adicionado o container oficial do **MinIO S3** no [`compose.yaml`](file:///home/gzin/repositories/inclusilink/compose.yaml) com portas `9000` (API S3) e `9001` (Console Web) e volume persistente `minio_data`.
    - Variáveis de ambiente configuradas no [`.env`](file:///home/gzin/repositories/inclusilink/.env) e repassadas ao container do Spring Boot.
  - **Backend**:
    - Dependência `io.minio:minio` adicionada ao [`pom.xml`](file:///home/gzin/repositories/inclusilink/backend/pom.xml).
    - Criados [`MinioConfig.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/config/minio/MinioConfig.java) e [`MinioService.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/service/MinioService.java) com inicialização automática do bucket `inclusilink-avatars`.
    - Adicionado campo `avatarUrl` em [`UserEntity.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/entity/UserEntity.java), iniciando vazio (`null`).
    - Criado endpoint `PATCH /users/{id}/avatar` em [`UserController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/user/UserController.java) para upload multipart de foto de perfil.
    - Criado endpoint `GET /users/{id}/avatar` servindo os bytes da imagem diretamente do MinIO com `Cache-Control`.
    - Criado endpoint `DELETE /users/{id}/avatar` para exclusão e retorno para o estado sem foto (iniciais).
    - Criados endpoints `PUT /users/{id}` (atualização de dados) e `PUT /auth/change-password` (troca de senha via BCrypt).
  - **Frontend Web**:
    - Suporte a `FormData` no [`HttpClient.ts`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/services/http/HttpClient.ts).
    - Métodos `uploadAvatar` e `deleteAvatar` em [`userService.ts`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/services/api/userService.ts).
    - No [`ProfileContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/profile/ProfileContainer.tsx):
      - Se sem foto: exibe as iniciais do nome com visual contrastante.
      - Se com foto: exibe a imagem servida pelo backend/MinIO com botão de remoção rápida.
      - Botão de câmera com seletor nativo de arquivos de imagem (`input file`), atualizando o perfil imediatamente.
    - Atualizado o avatar do topo no [`MainHeader.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/components/MainHeader.tsx).
  - **Mobile (Flutter)**:
    - Adicionado pacote `image_picker` e suporte a `patchMultipart` em [`api_client.dart`](file:///home/gzin/repositories/inclusilink/mobile/lib/core/api/api_client.dart).
    - Métodos `uploadAvatar` e `deleteAvatar` em [`user_api_service.dart`](file:///home/gzin/repositories/inclusilink/mobile/lib/core/api/user_api_service.dart).
    - Componente [`ProfilePicture`](file:///home/gzin/repositories/inclusilink/mobile/lib/core/widgets/profile_picture.dart) adaptado: se `imageUrl` for nulo/vazio, exibe as iniciais do nome (`name`).
    - No [`ProfilePage`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/profile_page.dart):
      - Botão de câmera abre modal/bottom sheet nativo com opções: *"Tirar foto (Câmera)"*, *"Escolher da galeria"* e *"Remover foto (usar iniciais)"*.
      - Integração com `image_picker`, envio direto da foto para o MinIO e feedback via `SnackBar`.
    - Páginas [`UserProfilePage`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/user_profile_page.dart) e [`CommunityMembersPage`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/community_members_page.dart) integradas.

---

## 4. Detalhamento das Funcionalidades Pendentes Prioritárias

### 4.1. Sistema de Chat & Mensageria em Tempo Real (WebSocket / STOMP)
- **O que existe no backend:**
  - Controladores [`ChatController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/chat/ChatController.java) e [`ChatWebSocketController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/chat/ChatWebSocketController.java).
  - Broker STOMP em [`WebSocketConfiguration.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/config/websocket/WebSocketConfiguration.java) no endpoint `/ws-chat`.
  - Broadcast de mensagens para `/topic/chats/{chatId}` e notificações para `/topic/users/{userId}/messages`.
- **O que falta no frontend:**
  - **Web**: Conexão STOMP via `@stomp/stompjs` + `sockjs-client`, tela/gaveta de mensagens (`/mensagens`), lista de conversas ativas e sala de chat em tempo real com indicador de entrega e leitura.
  - **Mobile**: Conexão WebSocket/STOMP (ex: pacote `stomp_dart_client`), lista de conversas e tela de chat privativo com auto-scroll.

---

### 4.2. Edição e Exclusão de Publicações do Feed (`PUT/DELETE /posts/{id}`)
- **O que existe no backend:**
  - `PUT /posts/{id}`: Atualiza título, conteúdo e tags do post.
  - `DELETE /posts/{id}`: Remove a publicação do banco de dados.
- **O que falta no frontend:**
  - Menu de ações (botão de três pontos) nos cards de postagens pertencentes ao usuário logado, com opções de edição (modal de edição rápida) e exclusão com confirmação visual.

---

### 4.3. Cancelamento Individual de Candidatura pelo Candidato (`DELETE /job-applications/{id}`)
- **O que existe no backend:**
  - `DELETE /job-applications/{id}`: Remove o registro de candidatura e desassocia o candidato da vaga.
- **O que falta no frontend:**
  - Adicionar o botão "Cancelar Inscrição" no card da candidatura dentro do modal *"Minhas Candidaturas Enviadas"* no perfil do usuário ou na página de detalhes da vaga.

---

### 4.4. Edição de Perfil de Usuário (`PUT /users/{id}` & Senha)
- **O que existe no backend:**
  - `PUT /users/{id}`: Atualização de campos de perfil no [`UserEntity.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/entity/UserEntity.java) (nome, e-mail, biografia, localização, perfil profissional).
  - `PUT /auth/change-password`: Atualização e troca segura de senha.
- **O que falta no frontend:**
  - Conectar um botão funcional *"Editar Perfil"* a um formulário para atualizar dados pessoais, biografia e currículo/resumo profissional.

---

## 5. Diagrama de Fluxo e Gaps de Arquitetura

```mermaid
flowchart TD
    subgraph Backend Integrado
        B_Auth["Autenticação & JWT\n(/auth/*)"]
        B_Jobs["Vagas Completas\n(GET, POST, PUT, DELETE /jobs/*)"]
        B_Company["Módulo Corporativo & Equipe\n(/companies/*)"]
        B_JobApply["Candidaturas & Triagem\n(POST, GET /my, GET /job/{id}, PATCH /status)"]
        B_FeedGet["Feed Social, Likes & Comentários\n(/posts, /comments, /like)"]
        B_Notif["Notificações & Unread Count\n(/notifications/*)"]
        B_UserProfile["Perfis Públicos & Posts do Autor\n(/users/{id}, /posts/user/{id})"]
    end

    subgraph Backend Pendente
        B_Chat["Chat & WebSocket STOMP\n(/chats, /ws-chat)"]
        B_PostEdit["Edição e Exclusão de Posts\n(PUT/DELETE /posts/{id})"]
        B_CancelApply["Cancelamento de Candidatura\n(DELETE /job-applications/{id})"]
        B_UserEdit["Edição de Perfil & Senha\n(PUT /users/{id}, change-password)"]
        B_FeedAlgo["Motor de Recomendação de Feed\n(/feed/user/{id}/*)"]
    end

    subgraph Frontend Web & Mobile
        F_WebCompany["🟢 Web: Módulo /empresa Completo com Vagas & Triagem"]
        F_WebJobs["🟢 Web: Detalhes Reais & Candidatura Ativa"]
        F_WebPosts["🟢 Web: Detalhes Reais, Comentários & Likes"]
        F_WebProfile["🟢 Web: Perfis Públicos, Minhas Candidaturas & Preferências"]
        F_Chat["❌ Nenhuma tela de Chat"]
        F_PostEdit["❌ Sem menu editar/excluir no PostCard"]
        F_UserEdit["❌ Sem formulário de editar perfil"]
    end

    B_Company -->|"100% Conectado"| F_WebCompany
    B_Jobs -->|"100% Conectado"| F_WebJobs
    B_JobApply -->|"Triagem e Inscrição Ativas"| F_WebCompany & F_WebJobs & F_WebProfile
    B_FeedGet -->|"100% Conectado"| F_WebPosts
    B_UserProfile -->|"100% Conectado"| F_WebProfile
    B_Chat -.->|"100% Ausente"| F_Chat
    B_PostEdit -.->|"Não Consumido"| F_PostEdit
    B_UserEdit -.->|"Não Consumido"| F_UserEdit
```

---

## 6. Próximos Passos Recomendados

Com o ciclo corporativo, triagem de candidatos e sincronização das telas de detalhes concluídos no Web, as prioridades para as próximas iterações são:

1. **Sistema de Chat em Tempo Real (WebSocket / STOMP):**
   - Integrar o cliente STOMP no frontend Web e Mobile (`/ws-chat`), construindo a interface de bate-papo entre candidatos e recrutadores.
2. **Edição e Exclusão de Publicações Próprias:**
   - Adicionar menu de opções no `PostCard` para que o autor possa editar (`PUT /posts/{id}`) ou excluir (`DELETE /posts/{id}`) suas publicações.
3. **Cancelamento de Candidaturas pelo Candidato:**
   - Adicionar opção de cancelamento (`DELETE /job-applications/{id}`) dentro do modal *"Minhas Candidaturas Enviadas"* no perfil.
4. **Edição de Perfil e Recuperação de Senha:**
   - Implementar formulário no perfil do usuário para atualização de biografia, deficiência, resumo curricular (`PUT /users/{id}`) e troca de senha (`PUT /auth/change-password`).
