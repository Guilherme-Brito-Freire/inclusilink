# Relatório Técnico: Instabilidade, Comportamentos Inesperados e Falhas de Integração no Frontend Web (`inclusilink-front`)

> **Data:** Novembro de 2026  
> **Status:** Concluído / Diagnóstico Detalhado  
> **Local do Arquivo:** `docs/relatorio_instabilidade_frontend_web.md`  
> **Módulo:** `inclusilink-front` (React + TypeScript + TailwindCSS)  
> **Backend de Referência:** `backend` (Spring Boot + PostgreSQL + Spring Security)

---

## 1. Resumo Executivo

O frontend web do **InclusiLink** apresenta uma camada visual acessível e polida, porém sofre de **instabilidade comportamental severa** causada pela convivência de **três arquiteturas conflitantes**:
1. **Mocks estáticos legados em memória** (`AppStateContext.tsx`, `jobsData.ts`, `feedData.ts`),
2. **Camadas parciais de conexão com a API** (`useJobs`, `useFeed`, `useNotifications`),
3. **Hardcodes e comportamentos fictícios (placeholders)** deixados na interface (botões com `onClick` vazio, links `href="#"`, inputs sem estado e redirecionamentos arbitrários).

O problema relatado de que **"a tela de empresa não mostra o que a empresa realmente criou"** e de que **"há botões esquisitos que parecem não fazer nada"** foi confirmado e mapeado em nível de linha de código.

---

## 2. Por que a Tela de Empresa Não Mostra o que Foi Criado? (Raio-X do Fluxo Corporativo)

A aparente "perda de dados" na área corporativa ocorre devido a uma cadeia de 5 falhas interligadas entre o cadastro, a publicação de vagas e a tela de gestão:

```mermaid
flowchart TD
    A["Cadastro de Empresa (/cadastro-empresa)"] -->|"Falha 1: Não executa register()"| B["Usuário fica sem autenticação / sem companyId"]
    B --> C["JobFormPage.tsx (/vaga)"]
    C -->|"Falha 2: Hardcode companyId = 1\nErro suprimido no catch"| D["Vaga é salva no mock local\nou vinculada à Empresa 1"]
    D --> E["Redireciona para /explorar"]
    E --> F["Usuário clica em 'Minha Empresa' (/empresa)"]
    F -->|"Falha 3: ROLE_COMPANY sem company cadastrada"| G["TRAVA EM LOOP INFINITO (Spinner eterno)"]
    F -->|"Se cadastrar uma empresa real (ID: 2)"| H["Busca vagas em GET /jobs/company/2"]
    H -->|"Falha 4: A vaga criada foi parar no ID 1"| I["Exibe: 'Nenhuma vaga divulgada ainda'"]
    I --> J["Ao criar vaga pela empresa e clicar 'Ver página pública'"]
    J -->|"Falha 5: JobDetailsPage lê mock em memória"| K["Exibe sempre 'Analista de QA Jr' (jobList[0])"]
```

### Detalhamento das 5 Causas Raízes:

### 1. O Cadastro de Empresa em `SignupPage.tsx` descarta a criação do usuário
* **Arquivo:** [`inclusilink-front/src/pages/SignupPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/SignupPage.tsx#L120-L138)
* **Código Atual:**
  ```tsx
  setLoading(true);
  try {
    if (!isCompany) {
      const user = new UserDataClass({ ... });
      await register(user);
    }
    go(isCompany ? "vaga" : "perfil");
  } catch {
    go(isCompany ? "vaga" : "perfil");
  }
  ```
* **O Erro:** Quando o usuário preenche a aba de Empresa (`isCompany === true`), a chamada de registro simplesmente **não é executada**. O sistema não cria o usuário no backend nem cria a entidade da empresa, redirecionando o gestor para `/vaga` como usuário anônimo ou sob a sessão residual anterior.

---

### 2. `JobFormPage.tsx` força `companyId = 1` fixo e suprime falhas silenciosamente
* **Arquivo:** [`inclusilink-front/src/pages/JobFormPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobFormPage.tsx#L77-L137)
* **Código Atual:**
  ```tsx
  job.companyId = 1; // ID da empresa atual (HARDCODED)
  ...
  addJob(jobItem); // Adiciona apenas no array em memória do navegador

  // Tenta sincronizar com o backend
  if (validation.result) {
    JobApiService.create(validation.result).catch(() => {}); // ERRO SILENCIADO
  }
  go("explorar");
  ```
* **O Erro:**
  1. O ID da empresa está cravado como `1`. Caso a empresa logada tenha outro ID ou se a empresa 1 não existir no banco, a API retorna erro `404 Not Found`.
  2. O `.catch(() => {})` engole o erro, fazendo o usuário acreditar que publicou com sucesso.
  3. A vaga é injetada apenas no `AppStateContext` local sob o ID `job_${Date.now()}`. Quando o usuário acessa outra máquina ou desloga, a vaga desaparece.

---

### 3. Loop Infinito (Spinner Eterno) no `CompanyContainer.tsx`
* **Arquivo:** [`inclusilink-front/src/feature/company/CompanyContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/company/CompanyContainer.tsx#L269-L276)
* **Código Atual:**
  ```tsx
  const companyId = resolvedCompanyId || user?.companyId;
  const isCompanyAccount = Boolean(
    companyId || company || user?.role === "ROLE_COMPANY" || user?.role === "empresa"
  );
  ...
  if (isCompanyAccount && !company) {
    return (
      <div className="p-16 flex flex-col items-center justify-center ...">
        <InclusiSpinner size="lg" label="Carregando painel da sua empresa..." showText />
        <p className="text-xs text-muted">Acessando suas vagas corporativas e equipe...</p>
      </div>
    );
  }
  ```
* **O Erro:** Se um usuário com a role `ROLE_COMPANY` não tiver uma empresa vinculada (`companyId === null`), o `useEffect` encerra o carregamento (`setIsLoading(false)`). Porém, a condição acima intercepta a renderização antes do formulário de criação de empresa. O componente fica travado exibindo o spinner de carregamento para sempre, sem exibir erro nem permitir que o usuário cadastre sua empresa.

---

### 4. Vagas Reais Não Batem com o `companyId` da Empresa Logada
* Quando a empresa finalmente acessa o painel, o hook faz a chamada:
  `GET /jobs/company/{companyId}`
* Como as vagas criadas pelo formulário anterior foram gravadas com `companyId: 1` ou salvas apenas no `localStorage`/memória, o backend retorna uma lista vazia `[]`. A tela então exibe: *"Nenhuma vaga divulgada ainda por esta empresa"*.

---

### 5. "Ver página pública ↗" abre sempre a vaga errada
* **Arquivo:** [`inclusilink-front/src/feature/company/CompanyContainer.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/feature/company/CompanyContainer.tsx#L648) e [`inclusilink-front/src/pages/JobDetailsPage.tsx`](file:///home/gzin/repositories/inclusilink/inclusilink-front/src/pages/JobDetailsPage.tsx#L34)
* **Código Atual:**
  ```tsx
  // No CompanyContainer:
  <a href={`/vagas/${job.id}`} target="_blank" rel="noreferrer">Ver página pública ↗</a>

  // Na JobDetailsPage:
  const { jobList } = useAppState();
  const job = jobList.find((j) => j.id === id) ?? jobList[0];
  ```
* **O Erro:** A `JobDetailsPage` não busca a vaga na API (`GET /jobs/{id}`). Ela pesquisa no array em memória `jobList` (que usa IDs em string `"j1"`, `"j2"`). Quando o ID numérico do banco (ex: `1`, `42`) não é encontrado, o operador de fallback (`?? jobList[0]`) entrega a vaga padrão ("Analista de QA Jr" da "TechAcesso"). O gestor da empresa vê uma vaga completamente alheia à dele.

---

## 3. Mapeamento de Botões Esquisitos, Inoperantes ou Que Não Fazem Nada

Abaixo estão listados todos os botões e links que produzem estranheza, não possuem ação funcional ou produzem efeitos colaterais na experiência:

| Componente / Tela | Elemento Visual | Código Atual | Comportamento Observado / Erro |
| :--- | :--- | :--- | :--- |
| **`JobCard.tsx`** | Ícone de Bookmark (Salvar Vaga) | `<button onClick={(e) => e.stopPropagation()}><BookmarkIcon /></button>` | **Completamente inerte.** Não salva vaga, não altera estado, não dá feedback visual. |
| **`PostCard.tsx`** | Botão "Compartilhar" | `handleShare` com `setTimeout(2000)` alterando texto para "Link copiado!" | **Feedback falso.** Não invoca `navigator.clipboard.writeText()`, não copia URL nenhuma. |
| **`ProfileContainer.tsx`** | Botão "Conectar-se" | `handleConnect` com timer de 2.5s | **Ação cosmética.** Não existe endpoint nem persistência de conexões. |
| **`ProfileContainer.tsx`** | "Minhas Candidaturas" | `onClick={() => go("explorar")}` | **Redirecionamento incoerente.** Envia o candidato para a tela de busca de vagas em vez de listar suas candidaturas. |
| **`ProfileContainer.tsx`** | "Preferências de Acessibilidade" | `onClick={() => go("explorar")}` | **Redirecionamento incoerente.** Envia para a busca de vagas sem abrir preferências. |
| **`HomePage.tsx`** | Formulário de Busca ("Buscar vagas") | Inputs sem `value` nem `onChange`; `form.onSubmit = () => go("explorar")` | **Descarta o que o usuário digita.** O texto digitado nos campos é ignorado ao clicar em "Buscar vagas". |
| **`HomePage.tsx`** | Tags "Em alta" (Administrativo, Tecnologia, etc.) | `onClick={() => go("explorar")}` | **Não filtra.** Abre a tela de vagas sem aplicar o filtro da tag clicada. |
| **`HomePage.tsx`** | Link "Fale com nossa equipe" | `<a href="#">Fale com nossa equipe</a>` | **Link morto.** Rola a tela para o topo da página sem abrir canal de suporte. |
| **`HomePage.tsx`** | 9 Links no Rodapé | `<a href="#">...</a>` ("Encontrar vagas", "Sobre nós", etc.) | **Links mortos.** Todos apontam para `#`, gerando rolagem involuntária. |
| **`SimpleFooter.tsx`** | Rodapé global | `<a href="#">Privacidade</a>`, `<a href="#">Termos</a>` | **Links mortos.** Presentes em quase todas as páginas. |
| **`LoginPage.tsx`** | "Esqueci minha senha" | `<a href="#">Esqueci minha senha</a>` | **Link morto.** Não possui fluxo nem modal de recuperação. |
| **`LoginPage.tsx`** | Checkbox "Lembrar de mim" | `<Checkbox id="lembrar">` não controlado | **Sem efeito.** Não altera expiração do token nem armazena preferências. |
| **`JobFormPage.tsx`** | "Fale com nossa equipe →" | `<a href="#">Fale com nossa equipe →</a>` | **Link morto.** |
| **`NotificationsContainer.tsx`**| "+ Notificação de Teste" | `onClick={handleSimulateNotification}` | **Botão de debug exposto em produção.** Injeta notificação de simulação visível para o usuário final. |

---

## 4. Inconsistências de Sessão e Falhas Arquiteturais

### 4.1 Cabeçalhos com Dados Hardcoded Forçados
Várias páginas continuam passando a prop `user={{ ... }}` manualmente para o `MainHeader`, sobrescrevendo o usuário real autenticado via `AuthContext`:
* **`JobFormPage.tsx` (Linha 144):** Passa `user={{ initials: "VC", name: "Viva Conecta", role: "Conta empresa" }}`. Mesmo logado como outro usuário ou empresa, o header sempre estampa "Viva Conecta".
* **`JobDetailsPage.tsx` (Linha 69):** Passa `user={{ initials: "GS", name: "Gabriel Silva", role: "Desenvolvedor Mobile" }}`.
* **`PostDetailsPage.tsx` (Linha 47):** Passa `user={{ initials: "GS", name: "Gabriel Silva", role: "Desenvolvedor Mobile" }}`.

### 4.2 Quebra de SPA com `window.location.href`
Em diversos pontos, o código realiza navegação atribuindo diretamente `window.location.href`, forçando o navegador a recarregar todo o bundle JavaScript, reinicializar os contextos React e zerar estados em memória:
* `JobCandidatesModal.tsx` (linhas 138 e 147): ao clicar no avatar ou nome do candidato.
* `PostCard.tsx` (linha 56): ao clicar no perfil do autor.
* `CompanyContainer.tsx` (linhas 769 e 779): ao clicar no perfil de um colaborador da equipe.
* `ProfileContainer.tsx` (linha 261): ao clicar em "Ver post completo →".
* `PostDetailsPage.tsx` (linha 69): ao clicar no autor da publicação.

*Deveria utilizar:* `useNavigate()` do `react-router-dom` ou o método `go` do `useNavigation`.

### 4.3 Candidaturas e Comentários Não Persistem na API
* **`JobDetailsPage.tsx`:** O botão "Candidatar-se à Vaga" consome `applyToJob` do `AppStateContext`, gravando o ID apenas num estado temporário do React. **Não consome `JobApplicationApiService.create` nem a rota `POST /job-applications`**. Quando o candidato recarrega a página, a candidatura não existe no banco e a empresa nunca recebe o candidato.
* **`PostDetailsPage.tsx`:** Ao enviar um comentário ou curtir o post, consome `addPostComment` e `togglePostLike` locais do `AppStateContext`, **sem sincronizar com `POST /posts/{id}/comments` nem `POST /posts/{id}/like`**.

### 4.4 Vitrine da HomePage Desconectada
Na `HomePage.tsx`, a seção de listagem de oportunidades lê `useAppState().jobList` (array fixo de `jobsData.ts`). Consequentemente, as vagas reais cadastradas por empresas através do sistema nunca aparecem na página principal do InclusiLink.

---

## 5. Matriz de Severidade e Priorização de Correção

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ URGENTE / CRÍTICO (Bloqueia o Fluxo de Negócio Corporativo)                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│ 1. SignupPage: Corrigir o registro de conta de empresa (chamar API real).      │
│ 2. JobFormPage: Remover companyId = 1 fixo; usar companyId do usuário logado.   │
│ 3. CompanyContainer: Resolver o loop infinito quando ROLE_COMPANY não tem emp. │
│ 4. JobDetailsPage: Buscar vaga real via GET /jobs/:id (eliminar mock).         │
│ 5. JobDetailsPage: Conectar botão de candidatura com POST /job-applications.   │
├─────────────────────────────────────────────────────────────────────────────────┤
│ ALTO (Inconsistência Visual e Sessão Quebrada)                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│ 6. Remover hardcode de usuário nos MainHeaders (JobForm, JobDetails, PostDet). │
│ 7. PostDetailsPage: Buscar post real via GET /posts/:id e salvar comentários.  │
│ 8. HomePage: Conectar campos de busca com parâmetros da ExploreJobsPage.       │
│ 9. HomePage: Consumir useJobs() na vitrine de vagas em vez de jobsData.ts.     │
├─────────────────────────────────────────────────────────────────────────────────┤
│ MÉDIO (UX / Botões Inertes e Dead Links)                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│ 10. Substituir todos os window.location.href por navigate do React Router.     │
│ 11. PostCard: Implementar cópia real para o clipboard no botão Compartilhar.  │
│ 12. JobCard: Implementar funcionalidade de salvar vaga ou ocultar o Bookmark.   │
│ 13. Profile: Criar tela/modal de "Minhas Candidaturas" e "Preferências".       │
│ 14. Substituir links href="#" por modais informativos ou rotas funcionais.      │
│ 15. Notifications: Ocultar botão de teste em ambiente de produção.             │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Conclusão e Próximos Passos

O diagnóstico comprova que os problemas observados pelo usuário (vagas da empresa que parecem sumir e botões que nada fazem) não são falhas pontuais de CSS ou layout, mas sim o resultado de **telas ainda presas ao estado estático em memória, cadastro de empresa desabilitado no submit e chaves estrangeiras fixadas com hardcode (`companyId = 1`)**.

A resolução desses pontos garantirá que o frontend web funcione com a mesma robustez e integração observada na API Spring Boot e no banco de dados PostgreSQL.
