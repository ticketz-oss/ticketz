import { io, Socket } from "socket.io-client";
import { getBackendUrl } from "./api";

function getFreshToken(fallback?: string): string {
  try {
    const raw = localStorage.getItem("token");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (typeof parsed === "string" && parsed) return parsed;
      } catch {
        return raw.replace(/^"|"$/g, "");
      }
    }
  } catch {}
  return (fallback || "").replace(/^"|"$/g, "");
}

class SocketService {
  private socket: Socket | null = null;
  private currentCompanyId: string | null = null;
  private activeChatTicketId: number | string | null = null;
  private tokenListenerAttached = false;

  private attachTokenListener() {
    if (this.tokenListenerAttached || typeof window === "undefined") return;
    this.tokenListenerAttached = true;

    window.addEventListener("chatv2:token-refreshed", ((e: CustomEvent<string>) => {
      const fresh = e.detail || getFreshToken();
      if (this.socket && fresh) {
        this.socket.io.opts.query = { token: fresh };
        if (!this.socket.connected) {
          this.socket.connect();
        }
      }
    }) as EventListener);
  }

  public connect(companyId: string, token: string): Socket {
    this.attachTokenListener();

    if (this.socket && this.socket.connected && this.currentCompanyId === companyId) {
      return this.socket;
    }

    if (this.socket) {
      this.socket.disconnect();
    }

    this.currentCompanyId = companyId;
    const url = getBackendUrl();
    const socketHost = url.startsWith("http")
      ? url.replace(/\/backend\/?$/, "")
      : window.location.origin;

    const initialToken = getFreshToken(token);

    this.socket = io(socketHost, {
      path: "/socket.io/",
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      query: {
        token: initialToken,
      },
    });

    // Always inject the latest refreshed JWT token before any reconnection attempt
    this.socket.io.on("reconnect_attempt", () => {
      const fresh = getFreshToken(token);
      if (this.socket && fresh) {
        this.socket.io.opts.query = { token: fresh };
      }
    });

    this.socket.on("connect", () => {
      console.log("🟢 WebSocket Connected to", socketHost);
      if (this.currentCompanyId) {
        this.socket?.emit("joinNotification");
        this.socket?.emit("joinTickets", "open");
        this.socket?.emit("joinTickets", "pending");
        this.socket?.emit("joinTickets", "closed");
      }
      if (this.activeChatTicketId) {
        this.socket?.emit("joinChatBox", `${this.activeChatTicketId}`);
      }
    });

    this.socket.on("disconnect", (reason) => {
      console.warn("🟡 WebSocket Disconnected:", reason);
      // If server closed the connection (e.g. expired token or proxy reset), refresh token and reconnect
      if (reason === "io server disconnect" && this.socket) {
        const fresh = getFreshToken(token);
        if (fresh) this.socket.io.opts.query = { token: fresh };
        this.socket.connect();
      }
    });

    this.socket.on("connect_error", (error) => {
      console.error("🔴 WebSocket Connection Error:", error);
      const fresh = getFreshToken(token);
      if (this.socket && fresh) {
        this.socket.io.opts.query = { token: fresh };
      }
    });

    return this.socket;
  }

  public getSocket(): Socket | null {
    return this.socket;
  }

  public ensureConnected() {
    if (this.socket && !this.socket.connected) {
      const fresh = getFreshToken();
      if (fresh) {
        this.socket.io.opts.query = { token: fresh };
      }
      this.socket.connect();
    }
  }

  public joinChat(ticketId: number | string) {
    this.activeChatTicketId = ticketId;
    if (this.socket?.connected) {
      this.socket.emit("joinChatBox", `${ticketId}`);
    }
  }

  public leaveChat(ticketId: number | string) {
    if (String(this.activeChatTicketId) === String(ticketId)) {
      this.activeChatTicketId = null;
    }
    if (this.socket?.connected) {
      this.socket.emit("leaveChatBox", `${ticketId}`);
    }
  }

  public disconnect() {
    this.activeChatTicketId = null;
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();
export default socketService;
