import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { parseIntent } from "../../bemax/routing/intent-parser";
import { routePortalIntent } from "../../bemax/routing/portal-router";
import { BemaxPromptInput } from "./BemaxPromptInput";

interface Conversation { id: string; }
interface ConversationMessage { id: string; role: "system" | "user" | "assistant"; content: string; createdAt: string; }
interface ChatMessage { role: "user" | "assistant"; content: string; }
interface ChatResponse { response: string; memoriesUsed?: string[]; confidence?: number; }

export function BemaxHud() {
  const navigate = useNavigate();
  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const createRequest = useRef<Promise<Conversation> | null>(null);

  useEffect(() => {
    let cancelled = false;
    createRequest.current ??= api<Conversation>("/api/bemax/conversations", {
      method: "POST",
      body: JSON.stringify({ title: "BEEMAX HUD Session" }),
    });
    createRequest.current.then(async (conversation) => {
      if (cancelled) return;
      setConversationId(conversation.id);
      const history = await api<ConversationMessage[]>(`/api/bemax/conversations/${encodeURIComponent(conversation.id)}/messages`);
      if (!cancelled) setMessages(history.filter((message) => message.role !== "system").map(({ role, content }) => ({ role, content })));
    }).catch((cause: unknown) => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : "Unable to start a BEEMAX conversation.");
    });
    return () => { cancelled = true; };
  }, []);

  const handlePrompt = useCallback(async (prompt: string) => {
    setError("");
    const intent = parseIntent(prompt);
    if (intent.type === "navigate" || intent.type === "simulate") {
      const target = intent.type === "simulate" ? "max-sim" : intent.target;
      const title = target === "max-sim" ? "MAX-SIM scenarios" : target;
      setMessages((previous) => [...previous, { role: "user", content: prompt }, { role: "assistant", content: `Opening ${title}.` }]);
      routePortalIntent(target, navigate);
      return;
    }

    if (!conversationId) {
      setError("BEEMAX is still creating your secure conversation. Please try again in a moment.");
      return;
    }

    setLoading(true);
    setMessages((previous) => [...previous, { role: "user", content: prompt }]);
    try {
      const result = await api<ChatResponse>("/api/bemax/chat", {
        method: "POST",
        body: JSON.stringify({ conversationId, message: prompt }),
      });
      setMessages((previous) => [...previous, { role: "assistant", content: result.response || "No response was returned." }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "BEEMAX could not complete the request.");
      setMessages((previous) => [...previous, { role: "assistant", content: "I couldn't complete that request. Check the error notice and try again." }]);
    } finally {
      setLoading(false);
    }
  }, [conversationId, navigate]);

  return (
    <section className="bemax-hud" aria-label="BEEMAX command surface">
      <header className="bemax-hud__heading">
        <div><span className="bemax-hud__eyebrow">PORTAL COMMAND SURFACE</span><h2>BEEMAX</h2></div>
        <span className={`bemax-hud__connection ${conversationId ? "is-ready" : ""}`} aria-live="polite">{conversationId ? "SESSION READY" : "CONNECTING"}</span>
      </header>
      <div className="bemax-hud__messages" role="log" aria-live="polite" aria-relevant="additions">
        {messages.length === 0 && <p className="bemax-hud__empty">Ask BEEMAX to open a Portal workspace or answer a question.</p>}
        {messages.map((message, index) => <article className={`bemax-hud__message is-${message.role}`} key={`${index}-${message.role}`}>
          <span>{message.role === "user" ? "YOU" : "BEEMAX"}</span><p>{message.content}</p>
        </article>)}
        {loading && <p className="bemax-hud__processing" role="status">BEEMAX is thinking…</p>}
      </div>
      {error && <p className="bemax-hud__error" role="alert">{error}</p>}
      <BemaxPromptInput onSubmit={handlePrompt} loading={loading || !conversationId} />
      <footer className="bemax-hud__footer">Navigation commands open Portal pages. MAX-SIM opens recorded scenarios; it does not start a new simulation.</footer>
    </section>
  );
}
