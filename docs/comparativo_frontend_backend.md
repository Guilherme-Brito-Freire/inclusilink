# Comparativo de Arquitetura: Frontend (Web & Mobile) vs Backend — InclusiLink

> **Data de Atualização:** Novembro de 2026  
> **Repositório:** `inclusilink`  
> **Status:** Plano de alinhamento executado — Implementação de DataClasses com Getters/Setters validadores, Handlers de erro, novos módulos de Jobs, Comentários e Notificações no Backend, e conectores de API Mobile.

---

## 1. Sumário Executivo e Diagnóstico Atualizado

O ecossistema **InclusiLink** foi totalmente alinhado entre suas três pontas:
1. **Backend (Spring Boot 3 + Java 21 + JPA + WebSocket):**
   - Implementado o módulo completo de **Vagas (`JobController`, `JobService`, DTOs e entidades enriquecidas)** com suporte a modalidade (`workModel`), geolocalização (`latitude`, `longitude`, `address`), faixa salarial, requisitos, benefícios e tags de acessibilidade física.
   - Implementado o módulo de **Comentários de Publicações (`CommentEntity`, `CommentRepository`, endpoints em `/posts/{id}/comments`)**.
   - Implementado o módulo de **Notificações (`NotificationEntity`, `NotificationRepository`, `/notifications`)**.
   - 23 testes unitários e de integração executados com 100% de sucesso (`BUILD SUCCESS`).
2. **Frontend Web (`inclusilink-front` - React + TypeScript):**
   - Criadas **DataClasses (`UserDataClass`, `CompanyDataClass`, `JobDataClass`, `PostDataClass`, `CommentDataClass`, `JobApplicationDataClass`)** com encapsulamento estrito (campos privados e `getters`/`setters` validadores).
   - Validações matemáticas estritas idênticas ao backend (algoritmo dos 11 dígitos do CPF, pesos w1/w2 do CNPJ, regras RFC de e-mail e políticas de senha).
   - Implementado o **`ValidationErrorHandler`** para interceptação de erros e feedback amigável ao usuário nos formulários de Login, Cadastro e Criação de Vagas.
   - Criada camada de clientes de API (`ApiClient`, `AuthService`, `JobApiService`, `PostApiService`).
3. **Frontend Mobile (`mobile` - Flutter + Dart):**
   - Criadas **DataClasses em Dart** espelhando os mesmos critérios de validação e restrições de tamanho/tipo através de `getters` e `setters` que disparam `ValidationException`.
   - Implementado o **`ValidationErrorHandler`** em Flutter com feedback visual contextualizado (`SnackBar` flutuante e mensagens em linha).
   - Conectores de rede em `mobile/lib/core/api/` preenchidos e operacionais (`ApiClient`, `AuthService`, `JobApiService`, `FeedApiService`, `ApiConfig`).
   - Implementada a tela de Login acessível (`LoginPage`).
   - Validação com `flutter analyze`: **0 issues**.

---

## 2. Matriz Comparativa Atualizada

| Módulo / Domínio | Frontend Web (`inclusilink-front`) | Frontend Mobile (`mobile`) | Backend (`backend`) | Status Atual |
| :--- | :--- | :--- | :--- | :--- |
| **Validação de Dados** | `UserDataClass`, `CompanyDataClass`, `JobDataClass`, `PostDataClass`, etc. com getters/setters validadores. | `UserDataClass`, `CompanyDataClass`, `JobDataClass`, `PostDataClass` com getters/setters e `ValidationException`. | Bean Validation (`@Valid`, `@NotBlank`, `@Size`, `@UserCpf`, `@CompanyCnpj`). | ✅ **100% Alinhado e Simétrico** |
| **Tratamento de Erros** | `ValidationErrorHandler` integrado aos formulários com exibição por campo e global. | `ValidationErrorHandler` com SnackBar acessível e mensagens contextuais. | `GlobalExceptionHandler` (`@RestControllerAdvice`) padronizando `ErrorResponse`. | ✅ **Tratamento Centralizado Ativo** |
| **Vagas (Jobs)** | `JobDataClass`, `JobApiService`, formulário validado, cálculo de rota OSRM e mapa. | `JobDataClass`, `JobApiService`, filtros de raio em km e acessibilidade. | `JobController` (`/jobs`), `JobService`, `JobEntity` com latitude, longitude, workModel e badges. | ✅ **Implementado e Testado** |
| **Candidaturas** | `JobApplicationDataClass`, interface de candidatura nos detalhes da vaga. | `JobApplicationDataClass`, fluxo de candidatura em memória e contrato pronto. | `/job-applications` com validações de duplicidade e expiração. | ✅ **Compatível** |
| **Feed & Comentários** | `PostDataClass`, `CommentDataClass`, `PostApiService` com suporte a comentários e curtidas. | `PostDataClass`, `CommentDataClass`, bottom sheet de comentários e `FeedApiService`. | `/posts` (CRUD + curtidas) e `/posts/{id}/comments` (criar e listar comentários). | ✅ **Implementado no Backend e Front** |
| **Notificações** | Página categorizada com ícones temáticos e contadores. | Página categorizada com badges de não lidas. | `NotificationController` (`/notifications`), `NotificationService`, `NotificationEntity`. | ✅ **Implementado no Backend e Front** |
| **Chat & WebSocket** | Contrato mapeado para integração futura. | Contrato mapeado para integração futura. | `/chats` (REST) e `/ws-chat` (WebSocket STOMP em tempo real) com testes. | ✅ **Backend Pronto** |
| **Autenticação** | Login e Cadastro validados via DataClass com feedback imediato. | `LoginPage` acessível com `ValidationErrorHandler` e `AuthService`. | `/auth/login`, `/auth/register` e `/auth/me` com JWT Bearer e BCrypt. | ✅ **Integrado** |

---

## 3. Detalhamento dos Validadores e Regras Estritas

```mermaid
flowchart LR
    subgraph Entrada do Usuario
        Input["Campos do Formulário"]
    end

    subgraph DataClass Frontend Web / Mobile
        Setters["Setters Validadores"]
        Rules["Regras Rigorosas:\n- CPF (Dígitos Verificadores)\n- CNPJ (Pesos w1, w2)\n- Email (RFC Regex)\n- Senha (8-30 chars, letras/nums)\n- String Limits (@Size)"]
    end

    subgraph Tratamento de Erro Frontend
        Handler["ValidationErrorHandler\n(Feedback Amigável / SnackBar / Alertas)"]
    end

    subgraph Backend Spring Boot
        Controllers["Endpoints REST\n(@Valid DTOs)"]
        GlobalHandler["GlobalExceptionHandler\n(ErrorResponse)"]
    end

    Input --> Setters
    Setters --> Rules
    Rules -- "Dado Inválido" --> Handler
    Rules -- "Dado Válido" --> Controllers
    Controllers -- "Falha de Negócio" --> GlobalHandler
```

### Regras Aplicadas em Todas as Camadas:
1. **CPF (`UserDataClass`):**
   - Limpeza de caracteres não numéricos.
   - Rejeição de sequências com todos os dígitos repetidos (`11111111111`, etc.).
   - Cálculo matemático do 1º e 2º dígitos verificadores idêntico ao `UserCpfValidator.java`.
2. **CNPJ (`CompanyDataClass`):**
   - Rejeição de repetidos.
   - Cálculo dos pesos `[5,4,3,2,9,8,7,6,5,4,3,2]` e `[6,5,4,3,2,9,8,7,6,5,4,3,2]` idêntico ao `CompanyCnpjValidator.java`.
3. **E-mail:**
   - Regex de validação de formato RFC estrito.
4. **Vagas (`JobDataClass`):**
   - `name`: 2 a 100 caracteres.
   - `workModel`: "Presencial", "Híbrido" ou "Remoto".
   - `latitude`: entre -90.0 e 90.0.
   - `longitude`: entre -180.0 e 180.0.
   - `fullDescription`: mínimo 10, máximo 4000 caracteres.
   - `expirationDate`: não pode ser anterior à data de início.
5. **Comentários (`CommentDataClass`):**
   - `authorName`: 2 a 100 caracteres.
   - `text`: 1 a 1000 caracteres.
