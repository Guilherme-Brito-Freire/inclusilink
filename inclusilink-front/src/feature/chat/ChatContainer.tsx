import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { ChatApiService } from "../../services/api/chatService";
import { StompChatClient, type ConnectionState } from "../../services/chat/StompChatClient";
import type { ChatInstance, ChatMessage, ChatRoom } from "../../domain/models/ChatModels";
import { InclusiSpinner } from "../../components/feedback/InclusiSpinner";
import { getWebSocketUrl } from "../../config/env";
import {
  ChatIcon,
  SendIcon,
  BriefcaseIcon,
  ArrowLeft,
  CheckCircle,
  ClockIcon,
} from "../../components/ui/Icons";

export const ChatContainer: React.FC = () => {
  const { user: authUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Parâmetros da URL
  const queryUserId = searchParams.get("userId") ? parseInt(searchParams.get("userId")!, 10) : null;
  const queryJobId = searchParams.get("jobId") ? parseInt(searchParams.get("jobId")!, 10) : null;
  const queryChatId = searchParams.get("chatId") ? parseInt(searchParams.get("chatId")!, 10) : null;

  // Estado das conversas
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [loadingRooms, setLoadingRooms] = useState<boolean>(true);
  const [searchFilter, setSearchFilter] = useState<string>("");

  // Estado da conversa ativa
  const [activeInstance, setActiveInstance] = useState<ChatInstance | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Paginação de mensagens
  const [page, setPage] = useState<number>(0);
  const [hasMoreOlder, setHasMoreOlder] = useState<boolean>(true);
  const [loadingOlder, setLoadingOlder] = useState<boolean>(false);

  // Conexão WebSocket / STOMP
  const [connectionState, setConnectionState] = useState<ConnectionState>("disconnected");
  const stompClientRef = useRef<StompChatClient | null>(null);

  // Input de mensagem
  const [inputText, setInputText] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);

  // Referências para rolagem e layout
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef<boolean>(true);

  // Carrega todas as conversas do usuário
  const loadChatRooms = useCallback(async () => {
    setLoadingRooms(true);
    try {
      const rooms = await ChatApiService.getUserChats();
      setChatRooms(rooms);
    } catch {
      setChatRooms([]);
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  useEffect(() => {
    loadChatRooms();
  }, [loadChatRooms]);

  // Inicializa ou seleciona um chat baseado nos query params ou seleção do usuário
  const initChatSession = useCallback(
    async (params: { targetUserId?: number; jobId?: number; chatId?: number }) => {
      setLoadingChat(true);
      setChatError(null);
      setPage(0);

      try {
        let instance: ChatInstance;

        if (params.targetUserId || params.jobId) {
          instance = await ChatApiService.initiateInstance({
            targetUserId: params.targetUserId,
            jobId: params.jobId,
          });
        } else if (params.chatId) {
          // Se já temos o chatId, podemos buscar as mensagens iniciais e instanciar
          const recent = await ChatApiService.getMessages(params.chatId, { page: 0, size: 30 });
          instance = {
            chatId: params.chatId,
            status: "ACTIVE",
            wsEndpoint: "/ws-chat",
            sessionTicket: `ticket_${params.chatId}_${Date.now()}`,
            ticketExpiresInSeconds: 60,
            topicDestination: `/topic/chats/${params.chatId}`,
            userNotificationDestination: `/topic/users/${authUser?.id}/messages`,
            appSendDestination: `/app/chat/${params.chatId}/send`,
            interlocutor: {
              id: 0,
              name: "Conversa",
              email: "",
              role: "ROLE_CUSTOMER",
            },
            recentMessages: recent,
          };
        } else {
          return;
        }

        setActiveInstance(instance);
        setMessages(instance.recentMessages || []);
        setHasMoreOlder((instance.recentMessages || []).length >= 30);
        shouldAutoScrollRef.current = true;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Erro ao carregar sessão de chat.";
        setChatError(msg);
      } finally {
        setLoadingChat(false);
      }
    },
    [authUser?.id]
  );

  // Dispara a inicialização se houver parâmetros na URL
  useEffect(() => {
    if (queryUserId || queryJobId || queryChatId) {
      initChatSession({
        targetUserId: queryUserId ?? undefined,
        jobId: queryJobId ?? undefined,
        chatId: queryChatId ?? undefined,
      });
    }
  }, [queryUserId, queryJobId, queryChatId, initChatSession]);

  // Conexão STOMP via WebSocket para o chat ativo
  useEffect(() => {
    if (!activeInstance) return;

    // Desconecta cliente anterior se existir
    if (stompClientRef.current) {
      stompClientRef.current.disconnect();
      stompClientRef.current = null;
    }

    const wsUrl = getWebSocketUrl(
      activeInstance.wsEndpoint,
      activeInstance.sessionTicket
    );

    const token = localStorage.getItem("inclusilink_token");

    const client = new StompChatClient({
      url: wsUrl,
      ticket: activeInstance.sessionTicket,
      authToken: token,
      reconnectInterval: 4000,
      onStateChange: (st) => setConnectionState(st),
      onConnect: () => {
        // Inscreve no tópico do chat
        client.subscribe(activeInstance.topicDestination, (body) => {
          if (body && typeof body === "object") {
            const newMsg = body as ChatMessage;
            setMessages((prev) => {
              // 1. Se a mensagem já existe com o mesmo ID positivo do banco, não duplica
              if (prev.some((m) => m.id > 0 && m.id === newMsg.id)) {
                return prev;
              }

              // 2. Se for confirmação de uma mensagem otimista pendente (id < 0), substitui
              const pendingIdx = prev.findIndex(
                (m) =>
                  m.id < 0 &&
                  (m.senderId === newMsg.senderId || m.senderName === "Você" || m.senderId === (authUser?.id || 0)) &&
                  m.content.trim() === newMsg.content.trim()
              );

              if (pendingIdx !== -1) {
                const next = [...prev];
                next[pendingIdx] = { ...newMsg, status: "sent" };
                return next;
              }

              // 3. Caso contrário, adiciona a nova mensagem
              return [...prev, { ...newMsg, status: "sent" }];
            });
            shouldAutoScrollRef.current = true;
          }
        });
      },
      onError: (err) => {
        console.warn("[ChatContainer] STOMP aviso:", err);
      },
    });

    client.connect();
    stompClientRef.current = client;

    return () => {
      client.disconnect();
      stompClientRef.current = null;
    };
  }, [activeInstance, authUser?.id]);

  // Rolagem suave para o fim ao receber nova mensagem
  useEffect(() => {
    if (shouldAutoScrollRef.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Carregamento de mensagens anteriores com preservação de scroll
  const handleLoadOlder = async () => {
    if (!activeInstance || loadingOlder || !hasMoreOlder) return;

    const container = messagesContainerRef.current;
    const prevScrollHeight = container ? container.scrollHeight : 0;
    const prevScrollTop = container ? container.scrollTop : 0;

    setLoadingOlder(true);
    try {
      const oldestId = messages.length > 0 ? messages[0].id : undefined;
      const nextPage = page + 1;

      const older = await ChatApiService.getMessages(activeInstance.chatId, {
        page: nextPage,
        size: 30,
        beforeId: oldestId && oldestId > 0 ? oldestId : undefined,
      });

      if (older.length === 0) {
        setHasMoreOlder(false);
      } else {
        const existingIds = new Set(messages.map((m) => m.id));
        const filteredOlder = older.filter((m) => !existingIds.has(m.id));

        if (filteredOlder.length === 0) {
          setHasMoreOlder(false);
        } else {
          setPage(nextPage);
          setMessages((prev) => [...filteredOlder, ...prev]);
          if (older.length < 30) {
            setHasMoreOlder(false);
          }

          // Ajusta o offset para que a visualização não pule
          requestAnimationFrame(() => {
            if (container) {
              const diff = container.scrollHeight - prevScrollHeight;
              container.scrollTop = prevScrollTop + diff;
            }
          });
        }
      }
    } catch (e) {
      console.warn("Erro ao carregar mensagens anteriores:", e);
    } finally {
      setLoadingOlder(false);
    }
  };

  // Detector de rolagem para o topo
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.scrollTop <= 80 && !loadingOlder && hasMoreOlder) {
      handleLoadOlder();
    }
    // Desativa autoscroll se o usuário rolou para cima
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    shouldAutoScrollRef.current = isAtBottom;
  };

  // Envio de mensagem
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = inputText.trim();
    if (!text || !activeInstance || isSending) return;

    setIsSending(true);
    setInputText("");

    const optimisticId = -Date.now();
    const optimisticMessage: ChatMessage = {
      id: optimisticId,
      chatId: activeInstance.chatId,
      senderId: authUser?.id || 0,
      senderName: authUser?.username || "Você",
      content: text,
      sentAt: new Date().toISOString(),
      status: "sending",
    };

    // Adiciona otimisticamente com estado pendente (ícone de relógio)
    setMessages((prev) => [...prev, optimisticMessage]);
    shouldAutoScrollRef.current = true;

    try {
      const client = stompClientRef.current;
      if (client && client.getState() === "connected") {
        client.send(activeInstance.appSendDestination, {
          content: text,
          senderId: authUser?.id,
        });
      } else {
        // Fallback via REST
        const sent = await ChatApiService.sendMessageRest(activeInstance.chatId, text);
        // Atualiza a mensagem otimista pelo ID real e status confirmado
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticId ? { ...sent, status: "sent" } : m))
        );
      }
    } catch {
      // Fallback em caso de erro no envio
      try {
        const sent = await ChatApiService.sendMessageRest(activeInstance.chatId, text);
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticId ? { ...sent, status: "sent" } : m))
        );
      } catch (err) {
        console.error("Falha ao enviar mensagem:", err);
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticId ? { ...m, status: "error" } : m))
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  // Filtra as salas de conversa pela barra de pesquisa
  const filteredRooms = useMemo(() => {
    if (!searchFilter.trim()) return chatRooms;
    const q = searchFilter.toLowerCase();
    return chatRooms.filter((r) => {
      const otherName = r.user1Id === authUser?.id ? r.user2Name : r.user1Name;
      const lastContent = r.lastMessage?.content || "";
      return otherName.toLowerCase().includes(q) || lastContent.toLowerCase().includes(q);
    });
  }, [chatRooms, searchFilter, authUser?.id]);

  // Formata hora ou data
  const formatTime = (isoString?: string) => {
    if (!isoString) return "";
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 h-[calc(100vh-140px)] min-h-[580px] flex flex-col">
      <div className="bg-white rounded-2xl border border-line shadow-sm overflow-hidden flex-1 flex flex-col md:flex-row">
        
        {/* ============================================================== */}
        {/* SIDEBAR DE CONVERSAS (Lista à esquerda)                       */}
        {/* ============================================================== */}
        <aside
          className={`w-full md:w-80 lg:w-96 border-r border-line flex flex-col bg-surface/30 ${
            activeInstance ? "hidden md:flex" : "flex"
          }`}
          aria-label="Lista de Conversas"
        >
          {/* Header da Barra Lateral */}
          <div className="p-4 border-b border-line bg-white">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
                <ChatIcon className="w-5 h-5 text-brand-blue" />
                <span>Mensagens</span>
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-sky text-brand-blue">
                {chatRooms.length} conversas
              </span>
            </div>

            {/* Campo de Busca */}
            <div className="mt-3 relative">
              <input
                type="text"
                placeholder="Buscar por contato ou mensagem..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full px-3.5 py-2 pl-9 rounded-lg bg-surface border border-line text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
              <span className="absolute left-3 top-2.5 text-muted pointer-events-none">
                🔍
              </span>
            </div>
          </div>

          {/* Lista de Contatos / Conversas */}
          <div className="flex-1 overflow-y-auto divide-y divide-line">
            {loadingRooms ? (
              <div className="p-12 flex justify-center">
                <InclusiSpinner size="md" label="Carregando conversas..." showText />
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <ChatIcon className="w-10 h-10 text-muted mx-auto opacity-40" />
                <p className="text-sm font-bold text-ink">Nenhuma conversa encontrada</p>
                <p className="text-xs text-muted">
                  Conecte-se com membros da comunidade ou envie candidaturas a vagas para iniciar uma conversa!
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/comunidade")}
                  className="px-3 py-1.5 rounded-lg bg-brand-blue text-white text-xs font-bold hover:bg-brand-navy cursor-pointer transition-colors"
                >
                  Explorar Comunidade
                </button>
              </div>
            ) : (
              filteredRooms.map((room) => {
                const isSelected = activeInstance?.chatId === room.id;
                const otherName = room.user1Id === authUser?.id ? room.user2Name : room.user1Name;
                const otherInitials = otherName.slice(0, 2).toUpperCase();

                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      setSearchParams({ chatId: room.id.toString() });
                      initChatSession({ chatId: room.id });
                    }}
                    className={`w-full p-4 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-brand-sky/40 border-l-4 border-brand-blue"
                        : "hover:bg-surface bg-white"
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-brand-navy text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {otherInitials}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-sm font-bold text-ink truncate">{otherName}</p>
                        <span className="text-[11px] text-muted shrink-0">
                          {formatTime(room.lastMessage?.sentAt)}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-muted truncate">
                        {room.lastMessage?.content || "Conversa iniciada. Diga um olá!"}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ============================================================== */}
        {/* ÁREA DA CONVERSA ATIVA (Chat à direita)                        */}
        {/* ============================================================== */}
        <main
          className={`flex-1 flex flex-col bg-white ${
            !activeInstance ? "hidden md:flex" : "flex"
          }`}
          aria-label="Área de Conversa"
        >
          {loadingChat ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12">
              <InclusiSpinner size="lg" label="Inicializando conexão em tempo real..." showText />
            </div>
          ) : chatError ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xl font-bold">
                !
              </div>
              <p className="text-base font-bold text-ink">{chatError}</p>
              <button
                type="button"
                onClick={() => {
                  if (queryUserId || queryJobId || queryChatId) {
                    initChatSession({
                      targetUserId: queryUserId ?? undefined,
                      jobId: queryJobId ?? undefined,
                      chatId: queryChatId ?? undefined,
                    });
                  }
                }}
                className="px-4 py-2 rounded-lg bg-brand-blue text-white text-xs font-bold hover:bg-brand-navy cursor-pointer transition-colors"
              >
                Tentar Novamente
              </button>
            </div>
          ) : activeInstance ? (
            <>
              {/* Top Header da Conversa */}
              <header className="p-4 border-b border-line flex items-center justify-between gap-3 bg-white">
                <div className="flex items-center gap-3">
                  {/* Botão Voltar no Mobile */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveInstance(null);
                      setSearchParams({});
                    }}
                    className="md:hidden p-1.5 rounded-lg border border-line text-ink hover:bg-surface cursor-pointer"
                    aria-label="Voltar para a lista de conversas"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <div className="w-10 h-10 rounded-full bg-brand-blue text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {activeInstance.interlocutor.name.slice(0, 2).toUpperCase()}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                      <span>{activeInstance.interlocutor.name}</span>
                      {activeInstance.interlocutor.companyName && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          {activeInstance.interlocutor.companyName}
                        </span>
                      )}
                    </h3>

                    {/* Informações do Interlocutor */}
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-muted">
                      <span>
                        {activeInstance.interlocutor.role === "ROLE_COMPANY"
                          ? "Empresa Parceira"
                          : "Membro da Comunidade"}
                        {activeInstance.interlocutor.email && ` • ${activeInstance.interlocutor.email}`}
                      </span>
                      {connectionState === "reconnecting" && (
                        <span className="text-amber-600 font-medium text-[10px]">
                          (Reconectando...)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </header>

              {/* Banner de Contexto de Vaga se Houver */}
              {activeInstance.jobContext && (
                <div className="px-4 py-2.5 bg-brand-sky/40 border-b border-line flex items-center justify-between text-xs font-semibold text-brand-navy">
                  <span className="flex items-center gap-1.5">
                    <BriefcaseIcon className="w-4 h-4 text-brand-blue" />
                    <span>Referente à vaga: <strong>{activeInstance.jobContext.title}</strong></span>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/vagas/${activeInstance.jobContext?.id}`)}
                    className="text-brand-blue hover:underline cursor-pointer"
                  >
                    Ver Vaga →
                  </button>
                </div>
              )}

              {/* Área de Mensagens com Rolagem e Paginação */}
              <div
                ref={messagesContainerRef}
                onScroll={handleScroll}
                className="flex-1 p-5 overflow-y-auto space-y-3 bg-[#F8FAFC]"
                role="log"
                aria-live="polite"
              >
                {/* Indicador de Paginação no Topo */}
                <div className="py-2 text-center">
                  {loadingOlder ? (
                    <div className="inline-flex items-center gap-2 text-xs text-muted">
                      <InclusiSpinner size="sm" />
                      <span>Carregando mensagens anteriores...</span>
                    </div>
                  ) : hasMoreOlder ? (
                    <button
                      type="button"
                      onClick={handleLoadOlder}
                      className="text-xs font-semibold text-brand-blue hover:text-brand-navy hover:underline cursor-pointer"
                    >
                      Carregar mensagens anteriores
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-medium">
                      Início da conversa
                    </span>
                  )}
                </div>

                {messages.length === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <ChatIcon className="w-10 h-10 text-muted mx-auto opacity-30" />
                    <p className="text-sm font-bold text-ink">Inicie a conversa!</p>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      Envie uma mensagem para tirar dúvidas sobre processos seletivos, rotinas ou acessibilidade.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOutgoing = msg.senderId === authUser?.id || msg.senderName === "Você";
                    const isPending = msg.id < 0 || msg.status === "sending";
                    const isError = msg.status === "error";

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isOutgoing ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] sm:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                            isOutgoing
                              ? "bg-brand-navy text-white rounded-br-sm shadow-sm"
                              : "bg-white text-ink border border-line rounded-bl-sm shadow-sm"
                          }`}
                        >
                          {!isOutgoing && (
                            <p className="text-[11px] font-bold text-brand-blue mb-1">
                              {msg.senderName}
                            </p>
                          )}
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          <div
                            className={`mt-1.5 text-[10px] flex items-center justify-end gap-1.5 ${
                              isOutgoing ? "text-slate-300" : "text-muted"
                            }`}
                          >
                            <span>{formatTime(msg.sentAt)}</span>
                            {isOutgoing && (
                              isPending ? (
                                <span title="Enviando...">
                                  <ClockIcon className="w-3.5 h-3.5 text-slate-300 animate-pulse" />
                                </span>
                              ) : isError ? (
                                <span title="Erro ao enviar mensagem" className="text-rose-400 font-bold text-[11px]">
                                  ✕
                                </span>
                              ) : (
                                <span title="Enviada com sucesso">
                                  <CheckCircle className="w-3.5 h-3.5 text-brand-teal" />
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Campo de Envio de Mensagem */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-line bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Digite sua mensagem (Pressione Enter para enviar)..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  aria-label="Digite sua mensagem acessível"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-surface border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim() || isSending}
                  className={`px-4 py-2.5 rounded-xl text-white font-bold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    !inputText.trim() || isSending
                      ? "bg-slate-300 cursor-not-allowed"
                      : "bg-brand-blue hover:bg-brand-navy"
                  }`}
                  aria-label="Enviar mensagem"
                >
                  <SendIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-brand-sky/40 text-brand-blue flex items-center justify-center">
                <ChatIcon className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-brand-navy">Selecione uma conversa</h3>
              <p className="text-xs text-muted max-w-sm">
                Escolha uma conversa na barra lateral para trocar mensagens em tempo real ou inicie um contato diretamente pelo perfil de um membro ou vaga.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
