# Relatório Técnico: Diagnóstico de Erros, Botões Inúteis e Inconsistências nos Frontends (Web e Mobile)

> **Data:** Novembro de 2026  
> **Status:** Diagnóstico Completo & Plano de Correção  
> **Localização:** `docs/relatorio_erros_inconsistencias_frontends.md`  
> **Módulos Analisados:**
> - `inclusilink-front` (Frontend Web: React 19, TypeScript, Vite, TailwindCSS)
> - `mobile` (Frontend Mobile: Flutter 3.x, Dart)
> - `backend` (Spring Boot 3.x, PostgreSQL, MinIO S3)

---

## 1. Sumário Executivo

Uma inspeção técnica aprofundada nos dois clientes do **InclusiLink** (`inclusilink-front` e `mobile`) revelou que ambos compartilham uma identidade visual e regras de acessibilidade sólidas, porém sofrem de **inconsistências funcionais severas**, **ações mortas (dead buttons)**, **engolimento silencioso de erros** e **desalinhamento arquitetural** entre si e com a API do backend.

### Principais Achados Consolidados:
1. **Botões Mortos e Inúteis**: Tanto o aplicativo mobile quanto o portal web possuem botões visualmente funcionais que, ao serem clicados, **não disparam nenhuma ação** (`onPressed: () {}`, `onClick` sem efeito, ícones estáticos fantasiados de botões) ou botões voltados apenas a testes de desenvolvimento (ex: *"Simular Notificação"*) expostos diretamente ao usuário final.
2. **Engolimento Silencioso de Erros (Silent Catches)**: Em fluxos críticos como candidatura a vagas e publicação de posts, requisições que falham no backend são capturadas por blocos `catch` vazios que forçam um estado de "sucesso simulado", iludindo o usuário com notificações positivas enquanto nada foi persistido no banco de dados.
3. **Mocks Silenciosos Subvertendo Resultados da API**: No mobile e na web, quando uma busca não retorna resultados legítimos ou a lista está vazia, o sistema injeta silenciosamente listas estáticas mockadas (`kMockJobOpportunities`, `kMockFeedPosts`), impedindo que o usuário veja o estado vazio real ou compreenda que sua busca não encontrou dados.
4. **Comportamento Divergente no Envio de Comentários**: No aplicativo mobile, comentar pelo modal rápido (`CommentsBottomSheet`) envia à API, mas comentar pela página de detalhes do post (`PostDetailsPage`) atualiza apenas a memória local temporária, descartando o comentário ao sair da tela.
5. **Paridade Funcional Desigual**: O aplicativo mobile não possui tela de cadastro de usuários (Sign Up) nem suporte a perfis corporativos/empresas, operando como um cliente exclusivo para candidatos, enquanto o frontend web possui módulos completos para gestão empresarial.

---

## 2. Diagnóstico Detalhado do Frontend Mobile (`mobile/lib`)

### 2.1. Botões Mortos, Inúteis e Placeholders (Dead Clicks)

| Arquivo e Linha | Elemento / Botão | Comportamento Atual | Impacto no Usuário |
| :--- | :--- | :--- | :--- |
| [`profile_page.dart:727`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/profile_page.dart#L723-L728) | `LargeBtn` *"Recursos Assistivos Ativos"* | Possui `onPressed: () {}` vazio. | O usuário clica e nada acontece; passa a sensação de botão travado. |
| [`profile_page.dart:733`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/profile_page.dart#L729-L734) | `LargeBtn` *"Ajustes de Exibição"* | Possui `onPressed: () {}` vazio. | Não abre nenhuma tela ou modal de ajuste de tamanho de fonte/contraste. |
| [`profile_page.dart:764`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/profile_page.dart#L760-L765) | `LargeBtn` *"Configurações de Notificações"* | Possui `onPressed: () {}` vazio. | Não permite configurar preferências de push notification. |
| [`post_card.dart:357`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/widgets/post_card.dart#L356-L362) | Ícone de Compartilhar (`Icons.share_outlined`) | É um widget `const Icon(...)` solto, sem `GestureDetector` ou `IconButton`. | Parece um botão de ação no rodapé do post, mas é totalmente inerte. |
| [`notifications_page.dart:170`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/notifications_page.dart#L168-L175) | Botão *"Simular Notificação"* | Dispara `_simulateNewNotification()`, injetando mock em memória. | Recurso de teste / depuração exposto na interface de produção do usuário final. |
| [`user_profile_page.dart:182`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/user_profile_page.dart#L180-L194) | Botão *"Compartilhar"* (Perfil Público) | Apenas dispara um `SnackBar` exibindo a URL em texto. | Não copia o link para a área de transferência (`Clipboard`) e não abre o compartilhador nativo do sistema operacional (`Share.share`). |

---

### 2.2. Falhas Críticas de Negócio e Engolimento de Erros

#### A. Falso Sucesso na Candidatura a Vagas (`job_details_page.dart`)
* **Local:** [`mobile/lib/features/presentation/pages/job_details_page.dart:724-746`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/job_details_page.dart#L724-L746)
* **Código Atual:**
  ```dart
  onPressed: _hasApplied ? null : () async {
    final messenger = ScaffoldMessenger.of(context);
    final intJobId = int.tryParse(job.id);
    if (intJobId != null && intJobId > 0) {
      try {
        await JobApplicationApiService.applyToJob(intJobId);
      } catch (_) {} // ERRO ENGOLIDO
    }
    setState(() { _hasApplied = true; });
    messenger.showSnackBar(
      SnackBar(content: Text('Candidatura enviada para ${job.companyName}!'))
    );
  }
  ```
* **O Problema:** Caso o token JWT tenha expirado, o usuário esteja offline ou o backend recuse a candidatura (por exemplo, vaga já encerrada ou usuário não autorizado), o `catch (_) {}` silencia o erro, marca o botão como *"Candidatura Enviada!"* e exibe mensagem de sucesso. O candidato acredita que está participando da seleção, mas a vaga nunca foi registrada no servidor.

#### B. Comentários Voláteis em `post_details_page.dart`
* **Local:** [`mobile/lib/features/presentation/pages/post_details_page.dart:67-82`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/post_details_page.dart#L67-L82)
* **Código Atual:**
  ```dart
  void _submitComment() {
    final text = _commentController.text.trim();
    if (text.isEmpty) return;

    final newComment = PostCommentModel(
      authorName: 'Você',
      authorRole: 'Membro InclusiLink',
      timeAgo: 'agora',
      text: text,
    );

    widget.onCommentAdded(newComment); // NÃO CHAMA O BACKEND!
    setState(() { _commentController.clear(); });
  }
  ```
* **O Problema:** Diferente do modal rápido [`CommentsBottomSheet`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/widgets/comments_bottom_sheet.dart#L71-L75) que aciona `FeedApiService.addComment(...)`, a tela completa de detalhes não possui integração com o backend. O comentário vive apenas no estado em memória daquela sessão e se perde para sempre assim que o usuário volta à tela inicial.

#### C. Injeção Silenciosa de Mocks Mascarando Buscas Vazias
* **Locais:** 
  - [`explore_page.dart:69-86`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/explore_page.dart#L69-L86)
  - [`initial_page.dart:45-56`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/initial_page.dart#L45-L56)
  - [`notifications_page.dart:46-58`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/notifications_page.dart#L46-L58)
* **O Problema:** Se a API retornar uma lista vazia `[]` (por exemplo, quando o usuário busca por um termo inexistente como *"Rust Developer"* ou quando não há notificações novas), o código força `_jobs = List.from(kMockJobOpportunities)`. Como resultado, o app sempre exibe vagas/posts falsos, impossibilitando que o usuário perceba que não há resultados para sua pesquisa.

#### D. Ausência Completa de Tela de Cadastro (Sign Up) no App
* **Local:** [`mobile/lib/features/presentation/pages/main_pages/login_page.dart`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/login_page.dart)
* **O Problema:** O método `AuthService.register(UserDataClass)` existe na camada de rede, mas a interface mobile possui apenas o formulário de login e o botão de *"Explorar vagas sem login"*. Não há como um novo candidato ou empresa criar conta pelo celular.

#### E. Bloqueio Indevido de Login por Validação de Complexidade de Senha
* **Local:** [`mobile/lib/features/presentation/pages/main_pages/login_page.dart:42-56`](file:///home/gzin/repositories/inclusilink/mobile/lib/features/presentation/pages/main_pages/login_page.dart#L42-L56)
* **O Problema:** No momento do login, o app passa as credenciais para o setter da `UserDataClass`, que valida se a senha tem entre 8 e 30 caracteres com letras e números. Regras de complexidade de senha só devem ser exigidas no **cadastro** e na **troca de senha**; no login, isso impede que contas antigas ou administradores acessem caso tenham senhas legadas.

---

## 3. Diagnóstico Detalhado do Frontend Web (`inclusilink-front/src`)

### 3.1. Botões Inúteis e Discrepâncias de UX

| Arquivo e Linha | Elemento / Botão | Comportamento Atual | Diagnóstico / Recomendação |
| :--- | :--- | :--- | :--- |
| [`NotificationsContainer.tsx:64`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/notifications/NotificationsContainer.tsx#L60-L77) | Botão *"Simular Notificação"* | Chama endpoint de teste para forçar uma notificação em tempo real. | Deve ser restrito a ambientes de desenvolvimento (`import.meta.env.DEV`) ou removido da interface pública. |
| [`HomePage.tsx:365-369`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/HomePage.tsx#L365-L369) | Links de rodapé *"Central de Ajuda"* e *"Fale com a gente"* | Executam `window.location.href = "mailto:suporte@inclusilink.com.br"`. | Abre abruptamente o cliente de e-mail do sistema sem avisar o usuário ou abrir modal de contato. |
| [`JobDetailsPage.tsx:40`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobDetailsPage.tsx#L39-L41) | Inicialização do estado `job` | `jobList.find(...) ?? jobList[0]`. | Se a vaga real estiver sendo carregada da API, a tela primeiro exibe os dados do primeiro mock (`jobList[0]`, "Analista de QA Jr"), causando flash de conteúdo incorreto antes da API responder. |
| [`JobCandidatesModal.tsx:144`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/components/company/JobCandidatesModal.tsx#L140-L148) | Avatar do Candidato no Painel de Vagas | Renderiza apenas iniciais em `div` circular. | O modal da empresa não carrega a foto de perfil do candidato, mesmo que ele tenha avatar cadastrado no MinIO. |

---

### 3.2. Inconsistências de Arquitetura e Persistência

#### A. Conflito entre Camada de Mocks (`AppStateContext`) e API Real
* **Arquivos:**
  - [`inclusilink-front/src/pages/HomePage.tsx:36-37`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/HomePage.tsx#L36-L37)
  - [`inclusilink-front/src/pages/JobFormPage.tsx:120-152`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobFormPage.tsx#L120-L152)
* **O Problema:** O frontend web mantém um `AppStateContext` em memória com arrays estáticos legados (`jobList`, `feedPosts`). Ao publicar uma vaga pelo formulário web, ele salva na API e também cria um objeto com ID simulado `job_${Date.now()}` no contexto local. Na `HomePage`, ele alterna entre dados reais e dados mockados dependendo do tamanho do array da API. Se o backend estiver vazio, o usuário vê dados fictícios que não existem no banco de dados.

#### B. Fallback Estático de `companyId = 1` em `JobFormPage.tsx`
* **Local:** [`inclusilink-front/src/pages/JobFormPage.tsx:75-90`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobFormPage.tsx#L75-L90)
* **O Problema:** Caso um recrutador acesse `/vaga` sem ter sua empresa devidamente vinculada à sessão (`user?.companyId` indefinido), o formulário assume `resolvedCompanyId = 1`. A vaga é então associada à primeira empresa do banco (ou gera erro 404/403 caso a empresa 1 pertença a outro usuário).

---

## 4. Matriz Comparativa: Divergências Cruciais Entre os Dois Frontends

| Funcionalidade / Fluxo | Frontend Web (`inclusilink-front`) | Frontend Mobile (`mobile`) | Impacto da Inconsistência |
| :--- | :--- | :--- | :--- |
| **Criação de Conta (Sign Up)** | Completa (candidato e empresa com CNPJ/CPF). | **Inexistente** (apenas Login). | Novos usuários não conseguem se registrar pelo celular. |
| **Módulo Corporativo (Empresas)** | Possui painel completo de vagas, equipe e aprovação de candidatos. | **Inexistente** (não há suporte para empresas). | Recrutadores não conseguem usar a plataforma pelo app mobile. |
| **Comentários em Posts** | Persiste sempre na API via `PostApiService.addComment`. | Divergente: no modal chama API, na tela cheia só altera memória local. | Comentários feitos na tela cheia do mobile somem ao navegar. |
| **Tratamento de Falha na Candidatura** | Trata exceção e exibe mensagem de erro na tela. | `catch (_) {}` silencioso com mensagem falsa de sucesso. | Candidato mobile não sabe que a inscrição falhou no servidor. |
| **Resultados de Busca Vazios** | Exibe estado vazio informativo (*"Nenhuma vaga encontrada"*). | Sobrescreve com lista de mocks (`kMockJobOpportunities`). | Usuário mobile acredita que os mocks são resultados da sua busca. |
| **Botão Compartilhar Perfil** | Copia URL canônica para o Clipboard e dá feedback visual. | Dispara `SnackBar` com URL pura em texto sem ação de cópia. | Usuário mobile precisa digitar o link manualmente. |
| **Ajustes de Acessibilidade** | Modal interativo salvando preferências no `localStorage`. | Botões com `onPressed: () {}` sem nenhuma ação. | Falha grave de acessibilidade no cliente mobile. |

---

## 5. Plano de Ação Recomendado (Matriz de Prioridades)

```mermaid
flowchart TD
    subgraph P1["Prioridade 1: Crítico (Bugs Funcionais & Falso Sucesso)"]
        A1["Remover catch vazio em job_details_page.dart (Mobile)"]
        A2["Conectar _submitComment() à API em post_details_page.dart (Mobile)"]
        A3["Remover injeção de mocks em buscas vazias (Mobile)"]
        A4["Remover validação rígida de senha na tela de login (Mobile)"]
    end

    subgraph P2["Prioridade 2: Paridade & Botões Mortos (Quick Wins)"]
        B1["Criar tela de Cadastro (Sign Up) no Mobile"]
        B2["Implementar ações nos botões mortos de profile_page.dart (Mobile)"]
        B3["Substituir ícone estático de compartilhar por IconButton (Mobile)"]
        B4["Restringir botões de 'Simular Notificação' ao ambiente dev"]
    end

    subgraph P3["Prioridade 3: Limpeza Arquitetural & Mocks"]
        C1["Extirpar AppStateContext e arquivos mock (Web e Mobile)"]
        C2["Padronizar contratos de DTOs de empresas e vagas"]
        C3["Implementar módulo corporativo responsivo no Mobile"]
    end

    P1 --> P2
    P2 --> P3
```

### Detalhamento das Ações:

1. **Correção Imediata de Candidaturas no Mobile (`job_details_page.dart`)**:
   - Exibir `CircularProgressIndicator` durante o envio.
   - Tratar erros da API: se der 401 ou 400, exibir `SnackBar` de erro vermelho com o motivo real e **não** marcar `_hasApplied = true`.
2. **Integração Real de Comentários no Mobile (`post_details_page.dart`)**:
   - Invocar `FeedApiService.addComment(postId, commentData)` antes de adicionar à lista local, espelhando o comportamento do `CommentsBottomSheet`.
3. **Eliminação do Fallback de Mocks Silenciosos**:
   - Quando a busca de vagas ou feed retornar `[]`, exibir um componente limpo de estado vazio (*"Nenhuma vaga/post encontrado para o filtro selecionado"*), sem forçar mocks.
4. **Implementação da Tela de Cadastro no Mobile**:
   - Adicionar o botão *"Não tem uma conta? Cadastre-se"* em `login_page.dart` e construir a tela de formulário com validação via `UserDataClass`.
5. **Remoção de Botões Mortos**:
   - Conectar os botões de acessibilidade do perfil mobile a um modal ou tela de preferências de acessibilidade real (contrastes, tamanho de fonte).
   - Tornar o ícone de compartilhamento do post clicável com integração ao pacote nativo de compartilhamento.

---

## 6. Status de Execução das Correções

Todas as correções mapeadas nas Prioridades 1 e 2 foram integralmente implementadas e validadas:

| Componente | Problema Original | Solução Implementada | Status |
| :--- | :--- | :--- | :--- |
| **Backend & Storage** | MinIO falhando por imagem descontinuada e permissão de volume | Atualizado para `alpine/minio:latest-release` com `user: root`, healthcheck via `wget`. | **Concluído** |
| **Backend Auth & Security** | Endpoint `/users/{id}/avatar` exigia JWT para visualização `<img>` e `Image.network` | Liberado publicamente no Spring Security via `permitAll()` com cabeçalhos `no-cache`. | **Concluído** |
| **Backend Cache Invalidation** | Troca de foto mantinha a mesma URL estática no app e web | URLs de avatar agora recebem query param de versão dinâmica (`?v=<timestamp>`). | **Concluído** |
| **Mobile (`job_details_page.dart`)** | Candidatura com `catch` vazio e falso sucesso | Implementado spinner de envio, validação HTTP (401/409/500) e feedback contextual via SnackBar. | **Concluído** |
| **Mobile (`post_details_page.dart`)** | Comentários salvos apenas em memória e perdidos no reload | Integrada a chamada assíncrona ao backend via `FeedApiService.addComment`. | **Concluído** |
| **Mobile (`post_card.dart` e perfil)** | Ícone de compartilhar inerte | Substituído por `IconButton` interativo com cópia do link público do post para a área de transferência (`Clipboard`). | **Concluído** |
| **Mobile (`profile_page.dart`)** | 3 botões com `onPressed: () {}` vazios | Implementados diálogos interativos com preferências de acessibilidade, tela e notificações. | **Concluído** |
| **Mobile (`notifications_page.dart`)** | Botão de simular solto em tela e sobrescrita com mocks | Removido botão de simulação da interface padrão, adicionado botão de marcar todas como lidas e estado vazio limpo. | **Concluído** |
| **Mobile (`explore_page.dart` e `initial_page.dart`)** | Injeção oculta de mocks quando busca ou feed voltam vazios | Removida injeção de `kMockJobOpportunities` e `kMockFeedPosts`; adicionados widgets amigáveis de Empty State. | **Concluído** |
| **Mobile (`login_page.dart` e cadastro)** | Validação de senha bloqueando login e falta de tela de cadastro | Removidas regex restritivas no login e criada tela nativa `SignUpPage` conectada a `AuthService.register()`. | **Concluído** |
| **Web (`JobDetailsPage.tsx`)** | Carregamento inicial exibia e piscava mock fixo `jobList[0]` | Estado inicial sem mock padrão, spinner durante loading e tela amigável de vaga inexistente/encerrada. | **Concluído** |
| **Web (`JobFormPage.tsx`)** | Fallback silencioso para empresa ID 1 | Validação rígida com bloqueio amigável se usuário não estiver vinculado a empresa válida. | **Concluído** |
| **Web (`NotificationsContainer.tsx`)** | Botão de teste exibido indiscriminadamente | Restrito exclusivamente ao modo de desenvolvimento (`import.meta.env.DEV`). | **Concluído** |

