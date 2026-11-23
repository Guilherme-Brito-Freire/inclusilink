/**
 * Cliente STOMP 1.2 nativo sobre WebSocket puro em TypeScript.
 * Não requer dependências externas, garantindo compatibilidade total com React 19 e navegadores modernos.
 */

export type StompCallback = (body: any, headers: Record<string, string>) => void;
export type ConnectionState = "connecting" | "connected" | "reconnecting" | "disconnected" | "error";

export interface StompClientOptions {
  url: string;
  ticket?: string;
  authToken?: string | null;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (err: Event | Error) => void;
  onStateChange?: (state: ConnectionState) => void;
  reconnectInterval?: number;
}

export class StompChatClient {
  private ws: WebSocket | null = null;
  private options: StompClientOptions;
  private state: ConnectionState = "disconnected";
  private subscriptions: Map<string, { destination: string; callback: StompCallback }> = new Map();
  private subCounter = 0;
  private reconnectTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private isIntentionallyClosed = false;

  constructor(options: StompClientOptions) {
    this.options = {
      reconnectInterval: 4000,
      ...options,
    };
  }

  public getState(): ConnectionState {
    return this.state;
  }

  private setState(newState: ConnectionState) {
    this.state = newState;
    this.options.onStateChange?.(newState);
  }

  public connect(): void {
    this.isIntentionallyClosed = false;
    this.clearTimers();
    this.setState("connecting");

    try {
      this.ws = new WebSocket(this.options.url);

      this.ws.onopen = () => {
        this.sendConnectFrame();
      };

      this.ws.onmessage = (event: MessageEvent) => {
        this.handleMessage(event.data);
      };

      this.ws.onerror = (error: Event) => {
        console.warn("[StompChatClient] Erro no socket:", error);
        this.options.onError?.(error);
      };

      this.ws.onclose = () => {
        this.clearHeartbeat();
        if (!this.isIntentionallyClosed) {
          this.setState("reconnecting");
          this.scheduleReconnect();
        } else {
          this.setState("disconnected");
          this.options.onDisconnect?.();
        }
      };
    } catch (err) {
      console.error("[StompChatClient] Falha ao instanciar WebSocket:", err);
      this.setState("error");
      this.scheduleReconnect();
    }
  }

  public disconnect(): void {
    this.isIntentionallyClosed = true;
    this.clearTimers();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.sendFrame("DISCONNECT", {});
        this.ws.close();
      } catch {
        // Ignora erros ao fechar
      }
    }
    this.ws = null;
    this.setState("disconnected");
  }

  public subscribe(destination: string, callback: StompCallback): string {
    const subId = `sub-${++this.subCounter}`;
    this.subscriptions.set(subId, { destination, callback });

    if (this.state === "connected" && this.ws?.readyState === WebSocket.OPEN) {
      this.sendFrame("SUBSCRIBE", {
        id: subId,
        destination,
      });
    }

    return subId;
  }

  public unsubscribe(subId: string): void {
    if (this.subscriptions.has(subId)) {
      this.subscriptions.delete(subId);
      if (this.state === "connected" && this.ws?.readyState === WebSocket.OPEN) {
        this.sendFrame("UNSUBSCRIBE", { id: subId });
      }
    }
  }

  public send(destination: string, body: unknown, headers: Record<string, string> = {}): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("Não é possível enviar mensagem: WebSocket não está conectado.");
    }

    const payload = typeof body === "string" ? body : JSON.stringify(body);
    this.sendFrame("SEND", {
      destination,
      "content-type": "application/json",
      ...headers,
    }, payload);
  }

  private sendConnectFrame(): void {
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const headers: Record<string, string> = {
      "accept-version": "1.1,1.2",
      "heart-beat": "10000,10000",
      host: "localhost",
      "x-timezone": userTimezone,
    };

    if (this.options.ticket) {
      headers["X-Session-Ticket"] = this.options.ticket;
    }

    if (this.options.authToken) {
      headers["Authorization"] = `Bearer ${this.options.authToken}`;
    }

    this.sendFrame("CONNECT", headers);
  }

  private sendFrame(command: string, headers: Record<string, string>, body: string = ""): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    let frame = `${command}\n`;
    for (const [key, value] of Object.entries(headers)) {
      frame += `${key}:${value}\n`;
    }
    frame += `\n${body}\x00`;

    this.ws.send(frame);
  }

  private handleMessage(data: string | ArrayBuffer): void {
    if (typeof data !== "string") return;

    // Heartbeat recebido (linha em branco)
    if (data === "\n" || data === "\r\n") {
      return;
    }

    // Separa múltiplos frames se chegarem juntos
    const rawFrames = data.split("\x00");
    for (const rawFrame of rawFrames) {
      const trimmed = rawFrame.trim();
      if (!trimmed) continue;

      this.parseAndDispatchFrame(trimmed);
    }
  }

  private parseAndDispatchFrame(rawFrame: string): void {
    const headerBodySplit = rawFrame.indexOf("\n\n");
    const headerPart = headerBodySplit !== -1 ? rawFrame.substring(0, headerBodySplit) : rawFrame;
    const bodyPart = headerBodySplit !== -1 ? rawFrame.substring(headerBodySplit + 2) : "";

    const lines = headerPart.split("\n");
    const command = lines[0]?.trim();
    const headers: Record<string, string> = {};

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const colonIdx = line.indexOf(":");
      if (colonIdx !== -1) {
        const k = line.substring(0, colonIdx).trim();
        const v = line.substring(colonIdx + 1).trim();
        headers[k] = v;
      }
    }

    if (command === "CONNECTED") {
      this.setState("connected");
      this.options.onConnect?.();
      this.startHeartbeat();
      this.resubscribeAll();
    } else if (command === "MESSAGE") {
      const subId = headers["subscription"];
      let parsedBody: any = bodyPart;
      try {
        parsedBody = JSON.parse(bodyPart);
      } catch {
        // Mantém como string se não for JSON válido
      }

      if (subId && this.subscriptions.has(subId)) {
        this.subscriptions.get(subId)!.callback(parsedBody, headers);
      } else {
        // Notifica por destino se subscription id não casou diretamente
        const dest = headers["destination"];
        for (const sub of this.subscriptions.values()) {
          if (sub.destination === dest) {
            sub.callback(parsedBody, headers);
          }
        }
      }
    } else if (command === "ERROR") {
      console.warn("[StompChatClient] STOMP ERROR:", headers["message"] || bodyPart);
      this.options.onError?.(new Error(headers["message"] || bodyPart));
    }
  }

  private resubscribeAll(): void {
    for (const [subId, sub] of this.subscriptions.entries()) {
      this.sendFrame("SUBSCRIBE", {
        id: subId,
        destination: sub.destination,
      });
    }
  }

  private startHeartbeat(): void {
    this.clearHeartbeat();
    this.heartbeatTimer = window.setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send("\n");
      }
    }, 10000);
  }

  private scheduleReconnect(): void {
    this.clearTimers();
    if (this.isIntentionallyClosed) return;

    this.reconnectTimer = window.setTimeout(() => {
      console.log("[StompChatClient] Tentando reconectar...");
      this.connect();
    }, this.options.reconnectInterval);
  }

  private clearHeartbeat(): void {
    if (this.heartbeatTimer !== null) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private clearTimers(): void {
    this.clearHeartbeat();
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
