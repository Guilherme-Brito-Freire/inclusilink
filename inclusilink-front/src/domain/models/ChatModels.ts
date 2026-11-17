export interface ChatMessage {
  id: number;
  chatId: number;
  senderId: number;
  senderName: string;
  senderEmail?: string;
  content: string;
  sentAt: string;
  status?: "sending" | "sent" | "error";
}

export interface Interlocutor {
  id: number;
  name: string;
  email: string;
  role: string;
  companyName?: string | null;
  avatarUrl?: string | null;
}

export interface JobContext {
  id: number;
  title: string;
  workModel?: string | null;
}

export interface ChatInstance {
  chatId: number;
  status: string;
  wsEndpoint: string;
  sessionTicket: string;
  ticketExpiresInSeconds: number;
  topicDestination: string;
  userNotificationDestination: string;
  appSendDestination: string;
  interlocutor: Interlocutor;
  jobContext?: JobContext | null;
  recentMessages: ChatMessage[];
}

export interface ChatRoom {
  id: number;
  user1Id: number;
  user1Name: string;
  user1Email: string;
  user2Id: number;
  user2Name: string;
  user2Email: string;
  status: string;
  createdAt: string;
  totalMessages: number;
  lastMessage?: ChatMessage | null;
}
