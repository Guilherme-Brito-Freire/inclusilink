# Plano de Implementação: Chat em Tempo Real com WebSockets no InclusiLink

> **Status:** Planejamento Arquitetural Aprovado  
> **Data:** 15 de Novembro de 2026  
> **Autor:** Antigravity AI Assistant & Equipe InclusiLink  
> **Target:** Mobile (Flutter), Backend (Spring Boot 3 + STOMP WebSocket) e Web (React)  

---

## 1. Visão Geral Executiva

O objetivo deste projeto é entregar uma experiência de **mensageria instantânea acessível e bidirecional** entre candidatos e recrutadores/empresas parceiras dentro do ecossistema InclusiLink.

O sistema adotará o protocolo **STOMP (Simple Text Oriented Messaging Protocol) sobre WebSockets**, garantindo multiplexação de tópicos, reconexão transparente e desacoplamento de canais. Para garantir máxima segurança e resolver as limitações de envio de headers HTTP durante o handshake WebSocket em clientes móveis, o fluxo contará com uma **Rota Dedicada de Autenticação e Instanciação de Sessão (`POST /chats/instance`)**.

```mermaid
sequenceDiagram
    autonumber
    actor C as Candidato (App Mobile)
    participant API as Backend REST (/chats/instance)
    participant WS as WebSocket STOMP Broker (/ws-chat)
    actor E as Empresa / Recrutador

    Note over C,API: 1. Autenticação & Instanciação
    C->>API: POST /chats/instance { targetUserId: 2, jobId: 10 } (com JWT Bearer)
    API->>API: Valida permissões & recupera/cria ChatEntity
    API->>API: Gera wsSessionTicket (token temporário de uso único)
    API-->>C: Retorna DTO da Instância (chatId, wsSessionTicket, canais)

    Note over C,WS: 2. Handshake & Conexão STOMP
    C->>WS: HTTP Upgrade GET /ws-chat?ticket=wst_xxx
    WS->>WS: Interceptor valida wsSessionTicket & autentica sessão
    WS-->>C: 101 Switching Protocols & STOMP CONNECTED

    Note over C,WS: 3. Assinatura de Tópicos
    C->>WS: SUBSCRIBE /topic/chats/14
    C->>WS: SUBSCRIBE /topic/users/5/messages

    Note over C,E: 4. Troca de Mensagens em Tempo Real
    C->>WS: SEND /app/chat/14/send { content: "Olá! Gostaria de tirar uma dúvida..." }
    WS->>WS: Persiste no PostgreSQL (tb_message)
    WS-->>C: BROADCAST /topic/chats/14 (Mensagem ecoada)
    WS-->>E: BROADCAST /topic/chats/14 (Mensagem recebida)
    WS-->>E: NOTIFY /topic/users/2/messages (Alerta de nova mensagem)
```

---

## 2. A Rota de Autenticação e Instanciação (`POST /chats/instance`)

### 2.1. O Problema Resolvido
1. **Limitação de Handshake:** No protocolo WebSocket padrão (RFC 6455), muitos clientes e bibliotecas móveis/web não conseguem injetar cabeçalhos HTTP customizados (`Authorization: Bearer <token>`) durante o handshake inicial de upgrade.
2. **Inicialização de Recursos:** Antes de abrir um socket para transmitir mensagens, o cliente precisa saber se a conversa já existe, qual é o seu `chatId`, quais canais STOMP deve assinar e obter dados atualizados do interlocutor.
3. **Tickets de Uso Único:** Evita expor o JWT principal em parâmetros de query de longa vida ou logs de proxy reverso.

### 2.2. Contrato da API

* **Endpoint:** `POST /chats/instance`
* **Autenticação:** Obrigatória via cabeçalho HTTP padrão (`Authorization: Bearer <JWT>`)
* **Payload de Entrada (Request):**
```json
{
  "targetUserId": 2,
  "jobId": 10
}
```
* **Payload de Retorno (Response - 200 OK / 201 Created):**
```json
{
  "chatId": 14,
  "status": "ACTIVE",
  "wsEndpoint": "/ws-chat",
  "sessionTicket": "wst_eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "ticketExpiresInSeconds": 60,
  "topicDestination": "/topic/chats/14",
  "userNotificationDestination": "/topic/users/5/messages",
  "appSendDestination": "/app/chat/14/send",
  "interlocutor": {
    "id": 2,
    "name": "Mariana Santos",
    "email": "recrutamento@bancohorizonte.com.br",
    "role": "ROLE_COMPANY",
    "companyName": "Banco Horizonte",
    "avatarUrl": "http://localhost:8080/users/2/avatar?v=1731693892"
  },
  "jobContext": {
    "id": 10,
    "title": "Desenvolvedor(a) Front-End Júnior",
    "workModel": "Híbrido"
  },
  "recentMessages": [
    {
      "id": 101,
      "chatId": 14,
      "senderId": 2,
      "senderName": "Mariana Santos",
      "content": "Olá Gabriel, vimos sua candidatura e adoramos seu portfólio!",
      "sentAt": "2026-11-15T14:32:00"
    }
  ]
}
```

---

## 3. Arquitetura do Backend (Spring Boot 3)

O backend já possui a estrutura base de entidades (`ChatEntity`, `MessageEntity`), repositórios e o controlador STOMP (`ChatWebSocketController`). As seguintes extensões serão adicionadas para suportar o fluxo completo:

### 3.1. Gerador e Validador de Tickets WebSocket
Criação do componente `WebSocketTicketService`:
* Gera um token compacto HMAC assinado contendo: `userId`, `chatId`, `targetUserId` e expiração de 60 segundos.
* Método `validateAndConsumeTicket(String ticket)` garante que o ticket só seja utilizado uma única vez para autenticar a conexão.

### 3.2. Interceptor de Handshake e Canais STOMP
* **`WebSocketHandshakeInterceptor`**:
  * Captura o parâmetro `?ticket=...` na URL de upgrade `/ws-chat` ou o header `X-Session-Ticket` no frame `STOMP CONNECT`.
  * Valida o ticket e popula o `Principal` na sessão do WebSocket com o usuário autenticado correspondente.
* **`SecurityConfiguration.java`**:
  * Adicionar `/ws-chat/**` e `/chats/instance` às regras de autorização do Spring Security, permitindo o upgrade HTTP do WebSocket com autenticação delegada ao interceptor.

### 3.3. DTOs e Novos Métodos no `ChatService`
* Implementar `ChatService.initiateChatInstance(ChatInstanceRequestDto, String userEmail)`:
  * Busca ou cria a `ChatEntity` entre os participantes.
  * Carrega as últimas 20 mensagens para preenchimento imediato da tela sem necessidade de requisição HTTP adicional.
  * Emite o `sessionTicket`.

---

## 4. Arquitetura do Aplicativo Mobile (Flutter)

### 4.1. Pacote e Dependências
* Adicionar ao `mobile/pubspec.yaml`:
  ```yaml
  dependencies:
    stomp_dart_client: ^1.0.1
    web_socket_channel: ^3.0.1
  ```

### 4.2. Estrutura de Pastas e Módulos

```text
mobile/lib/
├── core/
│   ├── api/
│   │   └── chat_api_service.dart          # Chamadas REST (/chats, /chats/instance, histórico)
│   └── services/
│       ├── websocket_chat_service.dart    # Gerenciador de conexão STOMP, reconexão e stream
│       └── chat_notification_manager.dart # Sincronização de contadores de mensagens não lidas
└── features/
    ├── data/
    │   └── models/
    │       ├── chat_instance_model.dart   # DTO de resposta da instância
    │       ├── chat_room_model.dart       # Modelo de conversa da listagem
    │       └── chat_message_model.dart    # Modelo de mensagem com status local
    └── presentation/
        ├── pages/
        │   ├── chat_conversation_page.dart# Tela da conversa com bolhas e envio em tempo real
        │   └── chat_list_page.dart        # Tela com lista de todas as conversas do usuário
        └── widgets/
            ├── chat_bubble_tile.dart      # Bolha de mensagem com suporte a leitor de tela
            └── chat_input_bar.dart        # Barra de digitação expansível e botão de envio acessível
```

### 4.3. Ciclo de Vida da Conexão (`WebSocketChatService`)

```mermaid
stateDiagram-v2
    [*] --> Desconectado
    Desconectado --> ObtendoInstancia: Usuário abre o chat
    ObtendoInstancia --> ConectandoSTOMP: POST /chats/instance OK (Ticket obtido)
    ConectandoSTOMP --> Conectado: STOMP CONNECTED recebido
    ConectandoSTOMP --> ErroConexao: Timeout ou Ticket inválido
    Conectado --> AssinandoTopicos: SUBSCRIBE /topic/chats/{id}
    AssinandoTopicos --> ProntoParaMensageria: Tópicos ativos
    ProntoParaMensageria --> Reconectando: Queda de rede / Heartbeat falhou
    Reconectando --> ObtendoInstancia: Renova Ticket
    ProntoParaMensageria --> Desconectado: Usuário fecha o chat / Faz logout
```

* **Resiliência:**
  * Heartbeats configurados a cada 10 segundos (`incoming: 10000ms`, `outgoing: 10000ms`).
  * Reconexão automática com backoff exponencial (1s, 2s, 5s, 10s).
  * Fila de mensagens pendentes: se o usuário enviar mensagem enquanto a conexão oscila, a mensagem é exibida com ícone de relógio e enviada assim que o socket for restabelecido.

---

## 5. Diretrizes de Acessibilidade (WCAG 2.1 AA)

Para manter o compromisso central do InclusiLink de acessibilidade universal:

1. **Rótulos Semânticos para Leitores de Tela (TalkBack e VoiceOver):**
   * Cada bolha de mensagem será envolvida em um `Semantics`:
     ```dart
     Semantics(
       label: 'Mensagem de ${msg.senderName}, enviada às ${msg.formattedTime}: ${msg.content}',
       child: ChatBubbleTile(message: msg),
     )
     ```
2. **Contraste Visual Elevado:**
   * Mensagens enviadas: Fundo Azul Marinho (`#0B2A5B`) com texto Branco Puro (`#FFFFFF`) — Contraste 12.8:1 (AAA).
   * Mensagens recebidas: Fundo Branco (`#FFFFFF`) com borda e texto Grafite Escuro (`#1F2937`) — Contraste 13.5:1 (AAA).
3. **Indicador de Foco e Acessibilidade por Teclado:**
   * Foco visível em todos os botões de ação e campo de texto com suporte a navegação por teclado físico/switch access.
4. **Alerta de Nova Mensagem:**
   * Utilização de `SemanticsService.announce('Nova mensagem recebida de ...', TextDirection.ltr)` para notificar deficientes visuais sem interromper a digitação.

---

## 6. Plano de Execução em Fases

| Fase | Foco | Entregáveis Principais |
| :---: | :--- | :--- |
| **Fase 1** | **Backend: Rota de Instância & Auth Interceptor** | • Criar `POST /chats/instance`<br>• Implementar gerador/validador de `sessionTicket`<br>• Configurar `WebSocketHandshakeInterceptor`<br>• Testes de integração de conexão STOMP |
| **Fase 2** | **Mobile: Infraestrutura & Cliente WebSocket** | • Adicionar `stomp_dart_client` no `pubspec.yaml`<br>• Criar `ChatApiService` e `WebSocketChatService`<br>• Gerenciamento de reconexão, fila pendente e streams |
| **Fase 3** | **Mobile: UI da Conversa & Acessibilidade** | • Implementar `ChatConversationPage`<br>• Desenvolver `ChatBubbleTile` e `ChatInputBar`<br>• Adicionar tags semânticas e leitor de tela<br>• Rolagem automática para mensagens novas |
| **Fase 4** | **Mobile: Lista de Chats & Pontos de Entrada** | • Criar `ChatListPage` (lista de chats com contadores não lidos)<br>• Adicionar botão *"Falar com Recrutador"* na `JobDetailsPage`<br>• Adicionar botão de chat nos perfis de empresa e candidatos |
| **Fase 5** | **Testes E2E, Fallbacks & Validação Final** | • Testar mensagens concorrentes entre dois dispositivos<br>• Testar reconexão sob perda de conexão Wi-Fi/4G<br>• Validação com talkback ativado e fontes ampliadas |

---

## 7. Status de Implementação das Fases

Todas as fases centrais do plano foram implementadas:

| Componente | Artefatos Criados / Atualizados | Status |
| :--- | :--- | :---: |
| **Backend: Rota de Instância** | • `ChatInstanceRequestDto.java`<br>• `ChatInstanceResponseDto.java`<br>• `ChatService.initiateChatInstance`<br>• `POST /chats/instance` no `ChatController.java` | **Concluído** |
| **Backend: Tickets & Segurança** | • Geração/validação de `ws_ticket` em `JwtTokenService.java`<br>• `WebSocketHandshakeInterceptor.java`<br>• `WebSocketAuthChannelInterceptor.java`<br>• Liberação de `/ws-chat/**` na `SecurityConfiguration.java` | **Concluído** |
| **Backend: Broker STOMP** | • Registro de interceptors em `WebSocketConfiguration.java`<br>• Broker simples `/topic` e `/queue`, prefixo `/app` | **Concluído** |
| **Mobile: Dependências** | • `stomp_dart_client: ^1.0.1` e `web_socket_channel: ^3.0.1` em `pubspec.yaml` | **Concluído** |
| **Mobile: Models & API** | • `ChatMessageModel`<br>• `ChatInstanceModel`<br>• `ChatRoomModel`<br>• `ChatApiService` (instância, listagem, mensagens e fallback REST) | **Concluído** |
| **Mobile: STOMP Client** | • `WebSocketChatService` com handshake via ticket, reconexão automática e fallback | **Concluído** |
| **Mobile: Telas & UI** | • `ChatBubbleTile` acessível com leitor de tela (TalkBack)<br>• `ChatConversationPage` com envio em tempo real e auto-scroll<br>• `ChatListPage` com histórico de conversas | **Concluído** |
| **Mobile: Pontos de Entrada** | • Ícone de mensagens na `HomeAppBar`<br>• Botão *"Conversar com a Empresa em Tempo Real"* em `JobDetailsPage` | **Concluído** |

