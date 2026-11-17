import { ApiClient } from "./apiClient";
import type { ChatInstance, ChatMessage, ChatRoom } from "../../domain/models/ChatModels";

export interface InitiateChatParams {
  targetUserId?: number;
  jobId?: number;
}

export interface GetMessagesParams {
  page?: number;
  size?: number;
  beforeId?: number;
}

export class ChatApiService {
  /**
   * Autentica e inicializa uma sessão de chat em tempo real com ticket WebSocket
   */
  public static async initiateInstance(params: InitiateChatParams): Promise<ChatInstance> {
    try {
      const response = await ApiClient.post<ChatInstance>("/chats/instance", params);
      return response;
    } catch (err) {
      // Fallback resiliente caso a rota /chats/instance não esteja disponível
      if (params.targetUserId && params.targetUserId > 0) {
        const legacyChat = await ApiClient.post<{ id: number }>("/chats", {
          recipientId: params.targetUserId,
        });

        if (legacyChat && legacyChat.id) {
          const recentMessages = await this.getMessages(legacyChat.id, { page: 0, size: 30 });
          return {
            chatId: legacyChat.id,
            status: "ACTIVE",
            wsEndpoint: "/ws-chat",
            sessionTicket: `ticket_fallback_${legacyChat.id}`,
            ticketExpiresInSeconds: 60,
            topicDestination: `/topic/chats/${legacyChat.id}`,
            userNotificationDestination: "/topic/users/messages",
            appSendDestination: `/app/chat/${legacyChat.id}/send`,
            interlocutor: {
              id: params.targetUserId,
              name: "Destinatário",
              email: "",
              role: "ROLE_CUSTOMER",
            },
            recentMessages,
          };
        }
      }
      throw err;
    }
  }

  /**
   * Lista todas as conversas do usuário autenticado
   */
  public static async getUserChats(): Promise<ChatRoom[]> {
    try {
      const response = await ApiClient.get<ChatRoom[]>("/chats");
      return Array.isArray(response) ? response : [];
    } catch {
      return [];
    }
  }

  /**
   * Busca mensagens de uma conversa com suporte a paginação (page/size ou cursor beforeId)
   */
  public static async getMessages(
    chatId: number,
    params: GetMessagesParams = {}
  ): Promise<ChatMessage[]> {
    const query = new URLSearchParams();
    if (params.page !== undefined) query.set("page", params.page.toString());
    if (params.size !== undefined) query.set("size", params.size.toString());
    if (params.beforeId !== undefined && params.beforeId > 0) {
      query.set("beforeId", params.beforeId.toString());
    }

    const qs = query.toString();
    const endpoint = `/chats/${chatId}/messages${qs ? `?${qs}` : ""}`;
    try {
      const response = await ApiClient.get<ChatMessage[]>(endpoint);
      return Array.isArray(response) ? response : [];
    } catch {
      return [];
    }
  }

  /**
   * Envia uma mensagem via HTTP REST (usado também como fallback se o socket oscilar)
   */
  public static async sendMessageRest(chatId: number, content: string): Promise<ChatMessage> {
    return ApiClient.post<ChatMessage>(`/chats/${chatId}/messages`, { content });
  }

  /**
   * Atualiza o status de uma conversa (ACTIVE, ARCHIVED, CLOSED)
   */
  public static async updateStatus(chatId: number, status: string): Promise<ChatRoom> {
    return ApiClient.patch<ChatRoom>(`/chats/${chatId}/status`, { status });
  }
}
