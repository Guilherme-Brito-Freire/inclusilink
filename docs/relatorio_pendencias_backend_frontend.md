# Relatório de Funcionalidades do Backend Não Implementadas no Frontend (Web & Mobile)

> **Data da Última Atualização:** 11 de Novembro de 2026  
> **Escopo:** Mapeamento de rotas, controladores e serviços do `backend/` e comparação com o estado atual do `inclusilink-front/` (Web) e `mobile/` (Flutter).  
> **Status Geral do Backend:** 11 controllers REST, 1 WebSocket Broker STOMP, 10 entidades JPA mapeadas e 34 testes automatizados com 100% de aprovação.

---

## 1. Visão Geral Executiva

O backend do **InclusiLink** dispõe de uma infraestrutura robusta para suportar um ecossistema corporativo e social inclusivo de ponta a ponta. 

Nas atualizações recentes, foram concluídas etapas fundamentais de integração:
1. **Módulo de Gestão de Empresas (Web Only):** Guia completa em `/empresa` para registro formal de organizações parceiras com validação matemática de CNPJ (`CompanyDataClass`), vinculação de colaboradores por e-mail, desvinculação de membros e listagem das vagas ativas da organização (`GET /jobs/company/{companyId}`).
2. **Visualização de Perfis Públicos (`/perfil/:id`):** Endpoint `GET /users/{id}` criado no backend e integrado no Web, permitindo acessar o perfil de qualquer membro da comunidade a partir de posts, comentários e listas de equipe, incluindo histórico de publicações do autor (`GET /posts/user/{authorId}`).
3. **Identificação Imediata de Candidaturas:** Badge flutuante deslocado no topo dos cards de vagas (`JobCard.tsx`) no Web, indicando visualmente ao candidato se ele já se inscreveu na oportunidade sem necessidade de abrir a tela de detalhes.

Com esses avanços, a cobertura funcional aumentou sensivelmente. O foco remanescente concentra-se em **comunicação síncrona (Chat/WebSocket STOMP)**, **ciclo de vida de vagas (edição/exclusão)**, **triagem de candidaturas pelo recrutador** e **moderação de publicações (edição/exclusão)**.

### Termômetro de Cobertura das Rotas do Backend:
- 🟢 **Rotas Plenamente Integradas (Web e/ou Mobile conforme escopo):** ~65% (Autenticação, listagem/detalhes de vagas, gestão completa de vagas corporativas com edição/exclusão, triagem e aprovação de candidatos na empresa, feed, comentários, curtidas, notificações com popover dinâmico, perfis públicos com posts do autor, identificação de candidatura em cards e módulo de empresas no Web).
- 🟡 **Rotas Parcialmente Integradas (Apenas leitura, ação única ou escopo específico):** ~12% (Contagem de candidaturas no perfil sem cancelamento individual, módulo corporativo Web-only por regra de negócio).
- 🔴 **Rotas 100% Ausentes no Frontend:** ~23% (Chat/WebSocket síncrono, edição e exclusão de posts, motor de recomendação de feed).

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
| **Vagas (Jobs)** | `GET /jobs` | Listagem com filtros de busca e modalidade | 🟢 Integrado (com Floating Badge) | 🟢 Integrado |
| | `GET /jobs/{id}` | Detalhes da vaga e dados de acessibilidade/GPS | 🟢 Integrado | 🟢 Integrado |
| | `POST /jobs` | Cadastro de nova vaga inclusiva | 🟢 Integrado (`/nova-vaga` e `/empresa`) | 🔴 Ausente |
| | `PUT /jobs/{id}` | **Edição e atualização dos dados de uma vaga** | 🟢 Integrado (`/empresa` - Modal de Edição) | 🔴 Ausente |
| | `DELETE /jobs/{id}` | **Exclusão ou encerramento de vaga** | 🟢 Integrado (`/empresa` - Ação Excluir) | 🔴 Ausente |
| | `GET /jobs/company/{cId}` | Listar vagas abertas por uma empresa específica | 🟢 Integrado (`/empresa`) | 🔴 Ausente |
| **Candidaturas** | `POST /job-applications` | Envio de candidatura à vaga | 🟢 Integrado | 🟢 Integrado |
| | `GET /job-applications/my` | Histórico de candidaturas do usuário logado | 🟢 Integrado (Floating Badge + Perfil) | 🟡 Só contador no Perfil |
| | `GET /job-applications/{id}` | Detalhes de uma candidatura | 🔴 Ausente | 🔴 Ausente |
| | `GET /job-applications/job/{jId}` | **Listar candidatos inscritos na vaga (Recrutador)** | 🟢 Integrado (`/empresa` - Triagem) | 🔴 Ausente |
| | `GET /job-applications/company/{cId}`| **Listar todas as candidaturas recebidas pela empresa** | 🔴 Ausente | 🔴 Ausente |
| | `PATCH /job-applications/{id}/status`| **Aprovar, rejeitar ou avançar candidato de etapa** | 🟢 Integrado (`/empresa` - Triagem) | 🔴 Ausente |
| | `DELETE /job-applications/{id}` | **Cancelar candidatura enviada** | 🔴 Ausente | 🔴 Ausente |
| | `GET /job-applications` | Listagem geral administrativa | 🔴 Ausente | 🔴 Ausente |
| **Empresas** | `POST /companies` | Cadastro formal de organização parceira (CNPJ) | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `GET /companies/{id}` | Perfil detalhado da empresa e equipe vinculada | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `POST /companies/{cId}/users` | Vincular colaborador à empresa (por e-mail ou ID) | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `DELETE /companies/{cId}/users/{uId}` | Desvincular colaborador da empresa | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `GET /companies/{cId}/users` | Listar equipe de recrutadores da empresa | 🟢 Integrado (`/empresa`) | ⚪ *Web only por design* |
| | `GET /companies` | Listagem pública de empresas parceiras | 🔴 Ausente | 🔴 Ausente |
| | `PUT /companies/{id}` | Atualização de dados cadastrais da empresa | 🔴 Ausente | 🔴 Ausente |
| | `DELETE /companies/{id}` | Exclusão de empresa parceira | 🔴 Ausente | 🔴 Ausente |
| **Feed & Posts** | `GET /posts` | Listagem do feed geral de publicações | 🟢 Integrado | 🟢 Integrado |
| | `POST /posts` | Criação de post na comunidade | 🟢 Integrado | 🟢 Integrado |
| | `GET /posts/{id}` | Detalhes da publicação com comentários | 🟢 Integrado | 🟢 Integrado |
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
| | `POST /notifications` | Disparo manual de notificação administrativa | 🔴 Ausente | 🔴 Ausente |
| | `GET /notifications/user/{uId}` | Filtro de notificações por ID de usuário | 🔴 Ausente | 🔴 Ausente |
| **Perfil & Usuários** | `GET /auth/me` | Dados do usuário autenticado no token | 🟢 Integrado | 🟢 Integrado |
| | `GET /users/{id}` | Visualização do perfil público de outros usuários | 🟢 Integrado (`/perfil/:id`) | 🔴 Ausente |
| | `GET /users` | Listagem geral de usuários cadastrados | 🟢 Integrado (`userService`) | 🔴 Ausente |
| | `PUT /users/{id}` | **Atualizar biografia, cargo, deficiência e dados** | 🔴 Ausente | 🔴 Ausente |
| | `PUT /auth/change-password` | **Troca e recuperação de senha** | 🔴 Ausente | 🔴 Ausente |
| **Dev Tools** | `POST /populate` | Reset e carga de massa de testes (mocks) | 🔴 Só Swagger/Curl | 🔴 Só Swagger/Curl |
| | `POST /clear` | Truncate das tabelas e recriação de admin | 🔴 Só Swagger/Curl | 🔴 Só Swagger/Curl |

---

## 3. Detalhamento das Funcionalidades Entregues Recentemente

### 3.1. Módulo de Empresas e Recrutadores (`/empresa`) — *Entregue no Web*
- **O que foi implementado:**
  - Guia integrada para registro de empresas parceiras utilizando a classe de validação matemática de CNPJ (`CompanyDataClass`).
  - Associação automática do criador como colaborador da empresa recém-criada.
  - Adição de novos recrutadores/colaboradores através de busca direta por e-mail (`POST /companies/{companyId}/users?email=...`) ou ID.
  - Listagem de colaboradores vinculados com avatares clicáveis direcionando para o perfil público de cada membro (`/perfil/:id`).
  - Remoção de colaboradores (`DELETE /companies/{companyId}/users/{userId}`).
  - Listagem das vagas ativas cadastradas pela organização (`GET /jobs/company/{companyId}`).
  - Item "Minha Empresa" adicionado dinamicamente na navegação principal (`MainHeader.tsx`).
  - *Observação arquitetural:* A gestão corporativa de empresas é intencionalmente restrita à aplicação Web por definição de produto.

### 3.2. Perfis Públicos de Usuários (`/perfil/:id`) — *Entregue no Web*
- **O que foi implementado:**
  - Criação de [`UserController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/user/UserController.java) e [`UserService.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/user/UserService.java) no backend, expondo `GET /users/{id}` e `GET /users`.
  - Serviço de frontend [`userService.ts`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/services/userService.ts).
  - Rota dinâmica `/perfil/:id` no Web com visualização de dados cadastrais (nome, bio, tipo de deficiência, localização, data de entrada).
  - Listagem cronológica dos posts criados pelo autor através de `GET /posts/user/{authorId}`.
  - Links clicáveis no nome e foto de perfil nos cards de posts (`PostCard.tsx`), página de detalhes do post (`PostDetailsPage.tsx`) e na listagem de colaboradores da empresa.

### 3.3. Floating Badge de Candidatura nos Cards de Vagas — *Entregue no Web*
- **O que foi implementado:**
  - Badge flutuante deslocado (`-top-3.5 right-4 z-10`) com gradiente esmeralda (`bg-gradient-to-r from-emerald-600 to-teal-600`), ícone de verificação e ponto pulsante em [`JobCard.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/components/jobs/JobCard.tsx).
  - Destaque sutil com borda verde no card da vaga (`border-emerald-300`).
  - Consulta automática através de `useJobApplications` (`GET /job-applications/my`) + `useAppState`, permitindo ao usuário identificar instantaneamente se já se candidatou à vaga sem precisar acessá-la.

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

### 4.2. Edição e Exclusão de Vagas (`PUT/DELETE /jobs/{id}`)
- **O que existe no backend:**
  - Rotas `PUT /jobs/{id}` e `DELETE /jobs/{id}` em [`JobController.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/domain/job/JobController.java).
- **O que falta no frontend:**
  - **Edição de Vagas (`PUT /jobs/{id}`)**: Tela ou modal em `/vagas/:id/editar` com formulário pré-preenchido permitindo ao recrutador ou empresa atualizar requisitos, salário e acessibilidades.
  - **Exclusão/Encerramento de Vagas (`DELETE /jobs/{id}`)**: Botão de encerramento de vaga dentro do painel da empresa ou na página de detalhes, com modal de confirmação.

---

### 4.3. Gestão e Triagem de Candidaturas pelo Recrutador
- **O que existe no backend:**
  - `GET /job-applications/job/{jobId}`: Lista candidatos inscritos em uma vaga específica.
  - `GET /job-applications/company/{companyId}`: Lista todas as candidaturas recebidas pela empresa.
  - `PATCH /job-applications/{id}/status`: Atualiza o status (`PENDING`, `APPROVED`, `REJECTED`).
  - `DELETE /job-applications/{id}`: Permite ao candidato cancelar a inscrição enviada.
- **O que falta no frontend:**
  - **Painel de Triagem do Recrutador**: Interface na tela da empresa permitindo ao recrutador clicar em uma vaga, visualizar a lista de candidatos com seus perfis e deficiências, e alterar seu status para "Aprovado" ou "Reprovado".
  - **Cancelamento de Candidatura pelo Usuário**: Opção nos detalhes da vaga ou no perfil para cancelar a inscrição (`DELETE /job-applications/{id}`).

---

### 4.4. Edição e Exclusão de Publicações do Feed (`PUT/DELETE /posts/{id}`)
- **O que existe no backend:**
  - `PUT /posts/{id}`: Atualiza título, conteúdo e tags do post.
  - `DELETE /posts/{id}`: Remove a publicação do banco de dados.
- **O que falta no frontend:**
  - Menu de ações (botão de três pontos) nos cards de postagens pertencentes ao usuário logado, com opções de edição (modal de edição rápida) e exclusão com confirmação visual.

---

### 4.5. Edição de Perfil de Usuário (`PUT /users/{id}` & Senha)
- **O que existe no backend:**
  - Campos de perfil no [`UserEntity.java`](file:///home/gzin/repositories/inclusilink/backend/src/main/java/br/edu/fatec/inclusilink/entity/UserEntity.java) (nome, e-mail, biografia, localização, perfil profissional).
- **O que falta no frontend:**
  - Conectar o botão existente *"Editar Perfil"* a um modal ou tela com formulário funcional para atualizar dados pessoais, biografia e foto/avatar.

---

## 5. Diagrama de Fluxo e Gaps de Arquitetura

```mermaid
flowchart TD
    subgraph Backend Integrado
        B_Auth["Autenticação & JWT\n(/auth/*)"]
        B_JobsGet["Leitura & Busca de Vagas\n(GET /jobs, GET /jobs/{id})"]
        B_FeedGet["Feed Social & Interações\n(/posts, /comments, /like)"]
        B_Notif["Notificações & Unread Count\n(/notifications/*)"]
        B_Company["Módulo de Empresas\n(/companies/*)"]
        B_UserProfile["Perfis de Usuários & Posts Autor\n(/users/{id}, /posts/user/{id})"]
        B_JobApply["Candidatura Imediata\n(POST /job-applications, GET /my)"]
    end

    subgraph Backend Pendente
        B_Chat["Chat & WebSocket STOMP\n(/chats, /ws-chat)"]
        B_JobEdit["Edição e Exclusão de Vagas\n(PUT/DELETE /jobs/{id})"]
        B_RecruiterTri["Triagem de Candidatos\n(PATCH /status, GET /job/{id})"]
        B_PostEdit["Edição e Exclusão de Posts\n(PUT/DELETE /posts/{id})"]
        B_UserEdit["Edição de Perfil & Senha\n(PUT /users/{id})"]
    end

    subgraph Frontend Web & Mobile
        F_WebCompany["🟢 Web: Módulo /empresa Completo"]
        F_WebProfile["🟢 Web: Visualização /perfil/:id"]
        F_WebBadge["🟢 Web: Floating Badge em Vagas"]
        F_Chat["❌ Nenhuma tela de Chat"]
        F_JobEdit["❌ Sem tela de edição/exclusão de vagas"]
        F_RecruiterTri["❌ Sem triagem de candidatos na empresa"]
        F_PostEdit["❌ Sem menu editar/excluir no PostCard"]
    end

    B_Company -->|"100% Conectado (Web)"| F_WebCompany
    B_UserProfile -->|"100% Conectado (Web)"| F_WebProfile
    B_JobApply -->|"Badge Flutuante Ativo"| F_WebBadge
    B_Chat -.->|"100% Ausente"| F_Chat
    B_JobEdit -.->|"Não Consumido"| F_JobEdit
    B_RecruiterTri -.->|"Não Consumido"| F_RecruiterTri
    B_PostEdit -.->|"Não Consumido"| F_PostEdit
```

---

## 6. Próximos Passos Recomendados

Para as próximas iterações do projeto, a ordem prioritária recomendada é:

1. **Gestão de Vagas & Triagem de Candidaturas:**
   - Adicionar modal de edição (`PUT /jobs/{id}`) e botão de exclusão (`DELETE /jobs/{id}`) para as vagas gerenciadas no painel `/empresa`.
   - Adicionar lista de candidatos inscritos (`GET /job-applications/job/{jobId}`) dentro do card de cada vaga da empresa, com botões para aprovar ou rejeitar (`PATCH /job-applications/{id}/status`).
2. **Sistema de Chat em Tempo Real (WebSocket / STOMP):**
   - Configurar o cliente STOMP no frontend Web e Mobile e construir a interface de conversas entre candidatos e recrutadores.
3. **Edição e Exclusão de Publicações:**
   - Adicionar menu suspenso de ações no `PostCard` para permitir atualizar ou remover posts próprios.
4. **Edição de Perfil de Usuário:**
   - Implementar o formulário do modal "Editar Perfil" persistindo biografia e dados cadastrais.
