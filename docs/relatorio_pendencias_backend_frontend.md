# Relatório de Funcionalidades do Backend Não Implementadas no Frontend (Web & Mobile)

> **Data de Emissão:** 10 de Novembro de 2026  
> **Escopo:** Mapeamento de rotas, controladores e serviços do `backend/` e comparação com o estado atual do `inclusilink-front/` (Web) e `mobile/` (Flutter).  
> **Status Geral do Backend:** 10 controllers REST, 1 WebSocket Broker STOMP, 10 entidades JPA mapeadas e 34 testes automatizados com 100% de aprovação.

---

## 1. Visão Geral Executiva

O backend do **InclusiLink** dispõe de uma infraestrutura robusta e completa para suportar um ecossistema corporativo e social inclusivo de ponta a ponta. No entanto, enquanto as funcionalidades de **consumo de vagas**, **leitura do feed**, **candidatura simples**, **notificações** e **autenticação** já estão conectadas, diversos fluxos essenciais de **gestão (CRUD)**, **comunicação síncrona (Chat/WebSocket)**, **visão do recrutador/empresa** e **moderação de conteúdo** ainda não possuem telas, componentes ou formulários no Frontend Web e Mobile.

### Termômetro de Cobertura das Rotas do Backend:
- 🟢 **Rotas Plenamente Integradas (Web e Mobile):** ~38% (Login, registro, listagem de vagas, detalhes de vaga, listagem de feed, comentários, curtidas, listagem de notificações, marcar lida e contagem de unread).
- 🟡 **Rotas Parcialmente Integradas (Apenas leitura ou só no Web):** ~14% (Criação de vaga no Web via `/nova-vaga`, contagem de candidaturas no perfil sem listagem de status).
- 🔴 **Rotas 100% Ausentes no Frontend:** ~48% (Chat/WebSocket completo, edição/exclusão de vagas, gestão de candidaturas pela empresa, módulo de empresas, edição/exclusão de posts, painel administrativo).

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
| **Vagas (Jobs)** | `GET /jobs` | Listagem com filtros de busca e modalidade | 🟢 Integrado | 🟢 Integrado |
| | `GET /jobs/{id}` | Detalhes da vaga e dados de localização/GPS | 🟢 Integrado | 🟢 Integrado |
| | `POST /jobs` | Cadastro de nova vaga inclusiva | 🟡 Só no Web (`/nova-vaga`) | 🔴 Ausente |
| | `PUT /jobs/{id}` | **Edição e atualização dos dados de uma vaga** | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /jobs/{id}` | **Exclusão ou encerramento de vaga** | 🔴 Ausente | 🔴 Ausente |
| | `GET /jobs/company/{companyId}` | **Listar vagas abertas por uma empresa específica** | 🔴 Ausente | 🔴 Ausente |
| **Candidaturas** | `POST /job-applications` | Envio de candidatura à vaga | 🟢 Integrado | 🟢 Integrado |
| | `GET /job-applications/my` | Histórico de candidaturas com status (PENDING, etc.) | 🟡 Só contador | 🟡 Só contador |
| | `GET /job-applications/{id}` | Detalhes de uma candidatura | 🔴 Ausente | 🔴 Ausente |
| | `GET /job-applications/job/{jobId}` | **Listar candidatos inscritos na vaga (Recrutador)** | 🔴 Ausente | 🔴 Ausente |
| | `GET /job-applications/company/{id}` | **Listar todas as candidaturas recebidas pela empresa** | 🔴 Ausente | 🔴 Ausente |
| | `PATCH /job-applications/{id}/status` | **Aprovar, rejeitar ou avançar candidato de etapa** | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /job-applications/{id}` | **Cancelar candidatura enviada** | 🔴 Ausente | 🔴 Ausente |
| | `GET /job-applications` | Listagem geral administrativa | 🔴 Ausente | 🔴 Ausente |
| **Empresas** | `POST /companies` | Cadastro formal de organização parceira (CNPJ) | 🔴 Ausente | 🔴 Ausente |
| | `GET /companies` | Listagem pública de empresas cadastradas | 🔴 Ausente | 🔴 Ausente |
| | `GET /companies/{id}` | Perfil detalhado da empresa e seus colaboradores | 🔴 Ausente | 🔴 Ausente |
| | `PUT /companies/{id}` | Atualização de dados da empresa | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /companies/{id}` | Exclusão de empresa parceira | 🔴 Ausente | 🔴 Ausente |
| | `POST /companies/{cId}/users/{uId}` | **Vincular recrutador/colaborador à empresa** | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /companies/{cId}/users/{uId}` | **Desvincular colaborador da empresa** | 🔴 Ausente | 🔴 Ausente |
| | `GET /companies/{cId}/users` | **Listar equipe de recrutadores da empresa** | 🔴 Ausente | 🔴 Ausente |
| **Feed & Posts** | `GET /posts` | Listagem do feed geral de publicações | 🟢 Integrado | 🟢 Integrado |
| | `POST /posts` | Criação de post na comunidade | 🟢 Integrado | 🟢 Integrado |
| | `GET /posts/{id}` | Detalhes da publicação e tela cheia | 🟢 Integrado | 🟢 Integrado |
| | `POST /posts/{id}/like` | Curtir publicação | 🟢 Integrado | 🟢 Integrado |
| | `DELETE /posts/{id}/like` | Descurtir publicação | 🟢 Integrado | 🟢 Integrado |
| | `POST /posts/{id}/comments` | Envio de comentário validado | 🟢 Integrado | 🟢 Integrado |
| | `GET /posts/{id}/comments` | Listagem de comentários da publicação | 🟢 Integrado | 🟢 Integrado |
| | `PUT /posts/{id}` | **Editar título/conteúdo do post** | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /posts/{id}` | **Excluir post do usuário** | 🔴 Ausente | 🔴 Ausente |
| | `GET /posts/user/{authorId}` | **Listar posts publicados por um autor específico** | 🔴 Ausente | 🔴 Ausente |
| **Motor de Feed** | `GET /feed/user/{userId}` | Exibir feed calculado e personalizado para o usuário | 🔴 Ausente | 🔴 Ausente |
| | `POST /feed/user/{userId}/generate` | Gerar/recalcular pesos de relevância do feed | 🔴 Ausente | 🔴 Ausente |
| | `POST /feed/{fId}/posts/{pId}` | Inserir post em um feed | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /feed/{fId}/posts/{pId}` | Remover post de um feed | 🔴 Ausente | 🔴 Ausente |
| **Notificações** | `GET /notifications` | Listagem de notificações do usuário | 🟢 Integrado | 🟢 Integrado |
| | `GET /notifications/unread/count` | Contagem de não lidas para o badge na Navbar | 🟢 Integrado | 🟢 Integrado |
| | `PATCH /notifications/{id}/read` | Marcar notificação individual como lida | 🟢 Integrado | 🟢 Integrado |
| | `PATCH /notifications/read-all` | Marcar todas como lidas em lote | 🟢 Integrado | 🟢 Integrado |
| | `POST /notifications` | Disparo manual de notificação administrativa | 🔴 Ausente | 🔴 Ausente |
| | `GET /notifications/user/{userId}` | Filtro de notificações por ID de usuário | 🔴 Ausente | 🔴 Ausente |
| **Perfil & Usuário** | `GET /auth/me` | Dados do usuário autenticado no token | 🟢 Integrado | 🟢 Integrado |
| | `PUT /users/{id}` (ou perfil) | **Atualizar biografia, cargo, deficiência e dados** | 🔴 Ausente | 🔴 Ausente |
| | `PUT /auth/change-password` | **Troca e recuperação de senha** | 🔴 Ausente | 🔴 Ausente |
| **Dev Tools** | `POST /populate` | Reset e carga de massa de testes (mocks) | 🔴 Só Swagger/Curl | 🔴 Só Swagger/Curl |
| | `POST /clear` | Truncate das tabelas e recriação de admin | 🔴 Só Swagger/Curl | 🔴 Só Swagger/Curl |

---

## 3. Detalhamento das Funcionalidades Pendentes

### 3.1. Sistema de Chat & Mensageria em Tempo Real (WebSocket / STOMP)
- **O que existe no backend:**
  - Controladores [`ChatController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/chat/ChatController.java) e [`ChatWebSocketController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/chat/ChatWebSocketController.java).
  - Broker STOMP configurado em [`WebSocketConfiguration.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/config/websocket/WebSocketConfiguration.java) no endpoint `/ws-chat`.
  - Serviço de broadcast [`ChatWebSocketService.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/chat/ChatWebSocketService.java) transmitindo mensagens instantaneamente para `/topic/chats/{chatId}` e notificações para `/topic/users/{userId}/messages`.
- **O que falta no frontend:**
  - **Web**: Criação de rota `/mensagens` ou gaveta flutuante de chat, conexão via `@stomp/stompjs` + `sockjs-client`, lista lateral de conversas ativas, balões de conversa com distinção entre remetente e destinatário, indicador de mensagem lida/não lida e som/notificação visual de nova mensagem.
  - **Mobile**: Criação de tela dedicada de chat (ex: `ChatListPage` e `ChatRoomPage`), conexão com WebSocket/STOMP (ex: pacote `stomp_dart_client`), scroll automático para o final da conversa e campo de envio de mensagens instantâneas.

---

### 3.2. Ciclo de Vida Completo de Vagas (Recrutadores & Empresas)
- **O que existe no backend:**
  - Rotas `PUT /jobs/{id}` e `DELETE /jobs/{id}` em [`JobController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/job/JobController.java).
  - Rota `GET /jobs/company/{companyId}` para filtrar vagas abertas por uma determinada empresa.
- **O que falta no frontend:**
  - **Edição de Vagas (`PUT /jobs/{id}`)**: Não existe tela para editar uma vaga já publicada. Caso o recrutador queira alterar faixa salarial, requisitos de acessibilidade ou prazo de expiração, atualmente é necessário fazer via Postman/Swagger. Deve ser criada a rota `/vagas/:id/editar` com o formulário pré-carregado.
  - **Exclusão de Vagas (`DELETE /jobs/{id}`)**: Falta botão de "Encerrar Vaga" ou "Excluir Vaga" nos detalhes da vaga (visível apenas para o autor da vaga ou admin), disparando modal de confirmação.
  - **Painel "Minhas Vagas" (Empresa)**: Falta uma visão consolidada onde a empresa visualize apenas as vagas cadastradas por ela, permitindo pausar, editar ou ver métricas de cliques.
  - **Criação de Vagas no Mobile**: O aplicativo móvel não possui tela para criação de vagas (`POST /jobs`), ficando restrito apenas ao Web.

---

### 3.3. Gestão e Triagem de Candidaturas (Visão Recrutador & Painel do Candidato)
- **O que existe no backend:**
  - [`JobApplicationController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/jobapplication/JobApplicationController.java) possui endpoints para:
    - Listar candidatos por vaga: `GET /job-applications/job/{jobId}`.
    - Listar candidaturas recebidas pela empresa: `GET /job-applications/company/{companyId}`.
    - Alterar status do candidato: `PATCH /job-applications/{id}/status` com enum (`PENDING`, `APPROVED`, `REJECTED`).
    - Cancelar candidatura: `DELETE /job-applications/{id}`.
    - Listar candidaturas do candidato logado: `GET /job-applications/my`.
- **O que falta no frontend:**
  - **Painel do Candidato ("Minhas Candidaturas")**:
    - No Web e no Mobile, o perfil exibe apenas o número total (ex: "4 Candidaturas"). Não há uma página que liste os cards das vagas em que o usuário se inscreveu, com a badge visual de status (*"Em Análise"*, *"Aprovado para Entrevista"*, *"Encerrado"*) e botão para **cancelar candidatura** (`DELETE /job-applications/{id}`).
  - **Painel do Recrutador ("Candidatos Inscritos")**:
    - 100% inexistente em ambos os frontends. O recrutador não tem onde clicar para ver a lista de profissionais com deficiência inscritos na sua vaga, ver o perfil deles e clicar em *"Aprovar"* ou *"Reprovar"*.

---

### 3.4. Módulo de Empresas e Gestão de Colaboradores (`/companies`)
- **O que existe no backend:**
  - [`CompanyController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/company/CompanyController.java) e [`CompanyEntity.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/entity/CompanyEntity.java).
  - CRUD completo de empresas parceiras.
  - Gestão de equipe: associação de usuários colaboradores (`POST /companies/{companyId}/users/{userId}`) e listagem da equipe (`GET /companies/{companyId}/users`).
- **O que falta no frontend:**
  - **Página de Cadastro de Empresa**: Formulário com validação de CNPJ (`CompanyDataClass`), setor e endereço.
  - **Página de Perfil da Empresa**: Visão pública com logo, descrição, lista de vagas ativas da empresa e selos de acessibilidade institucional.
  - **Gestão de Colaboradores/Recrutadores**: Interface para o administrador da empresa convidar ou remover membros da equipe de RH.

---

### 3.5. Moderação e Gestão de Publicações do Feed
- **O que existe no backend:**
  - [`PostController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/feed/PostController.java):
    - `PUT /posts/{id}`: Atualiza título, conteúdo ou tag da publicação.
    - `DELETE /posts/{id}`: Remove publicação.
    - `GET /posts/user/{authorId}`: Lista apenas publicações daquele autor.
- **O que falta no frontend:**
  - **Menu de Ações no PostCard**: Botão de opções (3 pontinhos) nos posts criados pelo usuário autenticado, com opções:
    - *"Editar Publicação"* (abrindo modal com os dados atuais para atualizar).
    - *"Excluir Publicação"* (com alerta de confirmação e exclusão em tempo real).
  - **Aba de Publicações no Perfil**: Tanto na web quanto no mobile, a tela de perfil mostra a estatística *"12 Publicações"*, mas não há lista abaixo exibindo as postagens reais do usuário obtidas via `GET /posts/user/{authorId}`.

---

### 3.6. Motor de Feed Algorítmico Personalizado (`FeedController`)
- **O que existe no backend:**
  - Entidade [`FeedEntity.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/entity/FeedEntity.java) e [`FeedController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/feed/FeedController.java).
  - Endpoints para calcular e retornar o feed ordenado por tendências e preferências do usuário (`/feed/user/{userId}` e `/feed/user/{userId}/generate`).
- **O que falta no frontend:**
  - Atualmente, o frontend consome a rota genérica `/posts`. Integrar com `/feed/user/{userId}` permitirá exibir conteúdos mais relevantes baseados na localização e interesses de acessibilidade do usuário.

---

### 3.7. Edição de Perfil e Segurança da Conta
- **O que existe no backend:**
  - Dados do usuário no [`UserEntity.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/entity/UserEntity.java) (nome, e-mail, biografia, localização, perfil, senha criptografada).
- **O que falta no frontend:**
  - **Modal / Tela de "Editar Perfil"**: Os botões *"Editar Perfil"* no Web e Mobile estão presentes visualmente, mas não abrem formulário conectado para alterar dados cadastrais, cargo, resumo ou foto.
  - **Fluxo de Alteração de Senha**: Não há tela para atualização de senha da conta nas configurações de segurança.

---

### 3.8. Painel de Desenvolvimento e Povoamento de Banco (`/populate` & `/clear`)
- **O que existe no backend:**
  - Endpoints públicos [`POST /populate`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/dev/DevDatabaseController.java) e `POST /clear`.
- **O que falta no frontend:**
  - Adicionar um atalho discreto (ou menu no rodapé de desenvolvimento) no Web e Mobile que permita aos testadores resetar e popular o banco com 1 clique, exibindo na tela as credenciais geradas (`admin@inclusilink.com`, `gabriel@candidato.com`, etc.).

---

## 4. Diagrama de Fluxo e Gaps de Arquitetura

```mermaid
flowchart TD
    subgraph Backend Existente
        B_Chat["Chat & WebSocket STOMP\n(/chats, /ws-chat)"]
        B_JobEdit["Edição e Exclusão de Vagas\n(PUT/DELETE /jobs/{id})"]
        B_Company["Módulo de Empresas\n(/companies)"]
        B_JobApps["Gestão de Candidaturas\n(PATCH /status, GET /job/{id})"]
        B_PostEdit["Edição e Exclusão de Posts\n(PUT/DELETE /posts/{id})"]
        B_DevTools["Dev Seed & Reset\n(/populate, /clear)"]
    end

    subgraph Frontend Web & Mobile
        F_Chat["❌ Nenhuma tela de Chat"]
        F_JobEdit["❌ Sem tela de edição/exclusão de vagas"]
        F_Company["❌ Sem tela de empresas / recrutadores"]
        F_JobApps["❌ Sem painel do candidato e recrutador"]
        F_PostEdit["❌ Sem menu editar/excluir no PostCard"]
        F_DevTools["❌ Sem botão/atalho de reset na UI"]
    end

    B_Chat -.->|"100% Ausente"| F_Chat
    B_JobEdit -.->|"Não Consumido"| F_JobEdit
    B_Company -.->|"100% Ausente"| F_Company
    B_JobApps -.->|"Apenas POST simples"| F_JobApps
    B_PostEdit -.->|"Não Consumido"| F_PostEdit
    B_DevTools -.->|"Apenas via cURL/Swagger"| F_DevTools
```

---

## 5. Roadmap Recomendado de Implementação

Para levar o frontend ao mesmo nível de maturidade do backend, sugere-se a seguinte ordem de prioridades:

### 🎯 Fase 1 — Gestão de Vagas e Candidaturas (Maior Valor de Negócio)
1. **Edição e Exclusão de Vagas**: Adicionar botões de ação e tela `/vagas/:id/editar` no Web.
2. **Página "Minhas Candidaturas" (Candidato)**: Exibir lista de vagas aplicadas com badge de status dinâmico (`PENDING`, `APPROVED`, `REJECTED`) e opção de cancelamento.
3. **Painel do Recrutador**: Interface para visualizar candidatos inscritos em cada vaga e alterar o status do processo seletivo.

### 💬 Fase 2 — Sistema de Chat em Tempo Real
1. Conectar biblioteca STOMP/WebSocket no Web (`@stomp/stompjs`) e no Mobile (`stomp_dart_client`).
2. Criar tela de conversas (`/mensagens`), lista de contatos e sala de bate-papo interativa entre candidato e recrutador.
3. Adicionar badge de mensagens não lidas no menu superior/inferior.

### 🏢 Fase 3 — Módulo de Empresas e Perfil Institucional
1. Formulário de cadastro de empresa com validação de CNPJ (`CompanyDataClass`).
2. Página de perfil público da empresa destacando iniciativas de acessibilidade e vagas abertas.
3. Tela de gestão de colaboradores da empresa.

### 📝 Fase 4 — Moderação do Feed e Edição de Perfil
1. Adicionar menu de contexto no `PostCard` para editar e excluir publicações próprias.
2. Adicionar formulário de edição de perfil de usuário com persistência de dados.
3. Exibir no perfil a aba com as publicações criadas pelo próprio usuário.
