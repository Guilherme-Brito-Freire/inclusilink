# Relatório de Diagnóstico: Base do Frontend Web (`inclusilink-front`) e Gaps de Injeção de Dados

> **Data:** Novembro de 2026  
> **Escopo:** Frontend Web React (`inclusilink-front`)  
> **Objetivo:** Mapear a base atual de código, verificar a conectividade HTTP, validar a ausência de hooks e mecanismos de injeção de dados e estruturar o plano de conexão com o Backend.

---

## 1. Resumo Executivo: Validação da Hipótese

> [!IMPORTANT]
> **A sua constatação está 100% correta.**  
> Atualmente, o frontend web possui **apenas a camada de transporte HTTP bruta** (`ApiClient`, `AuthService`, `JobApiService`, `PostApiService`) e as **DataClasses de validação** (`UserDataClass`, `JobDataClass`, etc.).  
> **Não existem hooks de ciclo de vida (`useJobs`, `useFeed`, `useNotifications`, `useAuth`), nem contextos reativos assíncronos, nem sistemas de injeção ou cache**.  
> Como resultado, **todas as telas de listagem, detalhes e feed continuam lendo arrays estáticos em memória (`jobsData.ts`, `feedData.ts`, `notificationsData.ts`)** através do `AppStateContext`.

---

## 2. Raio-X da Estrutura Atual

A tabela abaixo detalha o que já está construído e o que ainda está ausente no `inclusilink-front`:

```
inclusilink-front/src/
├── services/
│   ├── api/
│   │   ├── apiClient.ts          ✅ Cliente base (fetch, token Bearer, ApiError)
│   │   ├── authService.ts        ✅ Endpoints /auth (login, register, me)
│   │   ├── jobService.ts         ✅ Endpoints /jobs (getAll, getById, create, delete)
│   │   └── postService.ts        ✅ Endpoints /posts (getAll, create, like, comments)
│   └── locationService.ts        ✅ OpenStreetMap / Nominatim / OSRM
├── domain/
│   ├── models/                   ✅ DataClasses com Getters/Setters validadores
│   └── validation/               ✅ ValidationErrorHandler, regras CPF/CNPJ
├── context/
│   ├── NavigationContext.tsx     ⚠️ Apenas troca tela ativa em memória ('home', 'explorar', etc.)
│   └── AppStateContext.tsx       ❌ Monolítico e mockado (useState inicializado com arrays fixos)
├── hooks/
│   ├── useNavigation.ts          ⚠️ Retorna apenas estado de navegação
│   └── useAppState.ts            ❌ Retorna apenas o estado mockado do AppStateContext
└── pages/
    ├── LoginPage.tsx             ⚠️ Valida via DataClass, tenta login, mas UI não guarda sessão global
    ├── SignupPage.tsx            ⚠️ Valida via DataClass, tenta registro, fallback mock
    ├── ExploreJobsPage.tsx       ❌ Lê jobsData.ts fixo; sem loading, sem fetch
    ├── JobDetailsPage.tsx        ❌ Lê job do estado em memória
    ├── FeedPage.tsx              ❌ Lê feedData.ts fixo; sem integração com /posts
    ├── PostDetailsPage.tsx       ❌ Lê post do estado em memória
    ├── NotificationsPage.tsx     ❌ Lê notificationsData.ts fixo; sem chamada a /notifications
    └── ProfilePage.tsx           ❌ Hardcoded ("Gabriel Silva", 4 candidaturas, 38 seguidores)
```

---

## 3. Mapeamento Página a Página: Como os Dados Operam Hoje

| Página / Componente | O que Consome Hoje | O que Deveria Consumir do Backend | Status de Injeção |
| :--- | :--- | :--- | :---: |
| **`ExploreJobsPage.tsx`** | `useAppState().jobList` (array fixo de `jobsData.ts`) e cálculo local de distâncias. | `GET /jobs?search=...&workModel=...` | ❌ **Ausente** (Sem hook `useJobs`) |
| **`JobDetailsPage.tsx`** | Busca o item no array `jobList` por ID; candidatura salva ID num array local `appliedJobIds`. | `GET /jobs/{id}` e `POST /job-applications` | ❌ **Ausente** (Sem hook `useJobDetails` / `useApplyJob`) |
| **`FeedPage.tsx`** | `useAppState().posts` (array fixo de `feedData.ts`); curtir altera booleano no React state local. | `GET /posts`, `POST /posts`, `POST /posts/{id}/like` | ❌ **Ausente** (Sem hook `useFeed`) |
| **`PostDetailsPage.tsx`** | Busca o post no array de posts em memória; comentários adicionados em memória. | `GET /posts/{id}` e `POST /posts/{id}/comments` | ❌ **Ausente** (Sem hook `usePostDetails`) |
| **`NotificationsPage.tsx`** | `useAppState().notifications` (array fixo de `notificationsData.ts`). | `GET /notifications/user/{userId}` e `PATCH /notifications/{id}/read` | ❌ **Ausente** (Sem hook `useNotifications`) |
| **`ProfilePage.tsx`** | Exibe dados e contadores fixos no JSX (mock visual estático). | `GET /auth/me`, `GET /job-applications/my` | ❌ **Ausente** (Sem hook `useProfile`) |
| **`MainHeader.tsx`** | Recebe `user?: NavUser` via prop ou exibe valores padrão mockados. | Usuário autenticado vindo de um `AuthContext` global. | ❌ **Ausente** (Sem `AuthContext`) |
| **`JobFormPage.tsx`** | Já valida via `JobDataClass`, adiciona no `AppState` local e faz disparo assíncrono para `JobApiService.create`. | `POST /jobs` com feedback de sucesso/erro na UI. | ⚠️ **Parcial** (Já valida e envia, mas sem loading global) |

---

## 4. Diagrama Comparativo: Onde Estamos vs Onde Precisamos Chegar

### Situação Atual (Desconexão da UI):
```mermaid
flowchart TD
    subgraph Camada de UI
        Page["ExploreJobsPage / FeedPage / NotificationsPage"]
    end

    subgraph Estado em Memoria Atual
        Context["AppStateContext.tsx"]
        MockData["Mocks Estáticos:\n- jobsData.ts\n- feedData.ts\n- notificationsData.ts"]
    end

    subgraph Camada de Rede Isolada (Inativa na UI)
        Client["apiClient.ts / jobService.ts / postService.ts"]
        Backend["Backend Spring Boot (PostgreSQL)"]
    end

    Page -->|"Lê diretamente"| Context
    Context -->|"Carregado com"| MockData
    Client -.->|"Existe no código, mas nenhuma tela chama"| Backend
```

---

### Arquitetura Alvo Necessária (Injeção Reativa):
```mermaid
flowchart TD
    subgraph UI / Componentes
        Pages["Telas (ExploreJobs, Feed, Profile, Notifications)"]
        Components["Header, JobCard, PostCard, Modais"]
    end

    subgraph Camada de Injeção e Hooks Reativos
        AuthHook["useAuth() -> Sessão, Token, Perfil, Logout"]
        JobsHook["useJobs() -> { jobs, loading, error, refetch }"]
        FeedHook["useFeed() -> { posts, loading, likePost, addComment }"]
        NotifHook["useNotifications() -> { notifications, unreadCount, markAsRead }"]
        ApplyHook["useJobApplications() -> { myApplications, apply }"]
    end

    subgraph Serviços de API e Validação
        Services["jobService / postService / authService / notificationService"]
        DataClasses["DataClasses Validadores (UserDataClass, JobDataClass, etc.)"]
    end

    subgraph Backend Spring Boot
        API["REST Endpoints (/jobs, /posts, /notifications, /auth)"]
        DB[(PostgreSQL)]
    end

    Pages --> AuthHook & JobsHook & FeedHook & NotifHook & ApplyHook
    Components --> AuthHook & NotifHook
    AuthHook & JobsHook & FeedHook & NotifHook & ApplyHook --> Services
    Services --> DataClasses
    Services --> API --> DB
```

---

## 5. O Que Precisa Ser Construído para Conectar o Frontend Web

Para que o frontend web passe a refletir fielmente o banco de dados PostgreSQL sem quebrar a acessibilidade e o layout existente, precisamos implementar 3 pilares:

### Pilar 1: Gerenciamento Global de Autenticação (`AuthContext` + `useAuth`)
* **Objetivo:** Manter o usuário logado sincronizado entre telas e componentes (como o `MainHeader`), lendo o token JWT do `localStorage` e carregando os dados reais via `GET /auth/me`.
* **Retorno do Hook:** `{ user, token, isAuthenticated, isLoading, login, logout, register }`.

### Pilar 2: Hooks Customizados de Domínio
1. **`useJobs(filters)`:**
   - Estado: `jobs`, `loading`, `error`, `refetch`.
   - Busca em `GET /jobs?search=...&workModel=...`.
   - Recalcula distâncias geográficas automaticamente usando o `locationService` existente.
2. **`useFeed()`:**
   - Estado: `posts`, `loading`, `error`, `addPost`, `toggleLike`, `addComment`.
   - Busca em `GET /posts`.
   - Sincroniza curtidas com `POST /posts/{id}/like` e comentários com `POST /posts/{id}/comments`.
3. **`useNotifications()`:**
   - Estado: `notifications`, `unreadCount`, `loading`, `markAsRead`.
   - Busca em `GET /notifications`.
   - Atualiza status com `PATCH /notifications/{id}/read`.
4. **`useJobApplications()`:**
   - Estado: `applications`, `appliedJobIds`, `applyToJob`, `loading`.
   - Busca candidaturas reais do candidato em `GET /job-applications/my`.
   - Submete candidaturas via `POST /job-applications`.

### Pilar 3: Adaptação das Páginas e Estados de Loading
* Substituir os acessos a `useAppState()` nas páginas por esses hooks especializados.
* Adicionar indicadores de carregamento acessíveis (skeletons ou spinners) enquanto a requisição HTTP estiver em trânsito.
* Adicionar tratamento visual de fallback para caso o backend esteja temporariamente indisponível (mantendo o app utilizável).

---

## 6. Conclusão

A base visual e de validação está pronta e sólida. O próximo passo técnico natural para o Frontend Web é **a criação desses Hooks de Domínio e do `AuthContext`**, permitindo que os dados recém-populados no PostgreSQL pelo `/populate` apareçam imediatamente na interface do usuário.
