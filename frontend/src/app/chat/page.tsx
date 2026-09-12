"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { chatApi } from "@/lib/api/chat";
import type { ChatMessage, ChatSession, ChatSessionMessage } from "@/types/chat";
import { TopBar } from "@/components/layout/TopBar";
import { useTheme } from "@/lib/context/ThemeContext";

export default function ChatPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const searchParams = useSearchParams();
  const docId = searchParams.get("docId");

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatSessionMessage[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize Chat
  useEffect(() => {
    async function initChat() {
      try {
        if (docId) {
          // Create a new session focused on the document
          const session = await chatApi.createSession({
            title: `Discussion: ${decodeURIComponent(docId)}`,
            document_id: docId
          });
          setActiveSessionId(session.id);
          await loadSession(session.id);
        } else {
          // Load existing sessions
          const list = await chatApi.listSessions();
          setSessions(list);
          if (list.length > 0) {
            setActiveSessionId(list[0].id);
            await loadSession(list[0].id);
          } else {
            // Create a default general session
            const session = await chatApi.createSession({ title: "General Study Session" });
            setActiveSessionId(session.id);
            await loadSession(session.id);
          }
        }
      } catch (e) {
        console.error("Failed to initialize chat", e);
      }
    }
    initChat();
  }, [docId]);

  async function loadSession(id: string) {
    try {
      const sessionWithMessages = await chatApi.getSession(id);
      setMessages(sessionWithMessages.messages);
      // Update sessions list to ensure the active one is current
      const list = await chatApi.listSessions();
      setSessions(list);
    } catch (e) {
      console.error("Failed to load session", e);
    }
  }

  const handleNewSession = async () => {
    try {
      const session = await chatApi.createSession({
        title: "New Study Session",
        document_id: docId || null
      });
      setActiveSessionId(session.id);
      await loadSession(session.id);
    } catch (e) {
      console.error("Failed to create session", e);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !activeSessionId) return;

    const userQuery = input;
    setInput("");

    // Optimistically add user message
    const userMsg = {
      role: "user" as const,
      content: userQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      // Note: the actual ID comes from the backend, using dummy for UI
      id: "temp-id" as any,
      session_id: activeSessionId,
      created_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await chatApi.sendMessage(activeSessionId, {
        query: userQuery,
        document_id: docId || null
      });

      setMessages((prev) => [
        ...prev.filter(m => m.id !== "temp-id"),
        response.user_message,
        response.assistant_message
      ]);
    } catch (e) {
      console.error("Chat error", e);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant" as const,
          content: "I'm sorry, I encountered an error connecting to the brain. Please try again.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          id: "error-id" as any,
          session_id: activeSessionId || "",
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const navItems = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Courses", path: "/courses" },
    { label: "Documents", path: "/documents" },
    { label: "Chat", path: "/chat" },
  ];

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      width: "100vw",
      backgroundColor: "var(--bg-canvas)",
      fontFamily: "sans-serif",
      margin: 0,
      padding: 0,
      overflow: "hidden"
    }}>
      {/* Sidebar */}
      <div style={{
        width: "260px",
        backgroundColor: "var(--bg-surface-alt)",
        color: "var(--fg-primary)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
        flexShrink: 0
      }}>
        <div style={{
          padding: "0 24px 32px 24px",
          fontSize: "20px",
          fontWeight: "bold",
          letterSpacing: "-0.5px",
          color: "var(--fg-primary)"
        }}>
          AcademicOS
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {navItems.map((item) => (
            <div
              key={item.label}
              onClick={() => router.push(item.path)}
              style={{
                padding: "12px 24px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
                color: item.label === "Chat" ? "var(--fg-primary)" : "var(--fg-secondary)",
                backgroundColor: item.label === "Chat" ? "rgba(255,255,255,0.1)" : "transparent",
                transition: "all 0.2s"
              }}>
              {item.label}
            </div>
          ))}
        </nav>
      </div>

      {/* Main Area */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}>
        {/* TOP BAR */}
        <TopBar
          title="Academic AI Chat"
          showBackButton={!!docId}
          backPath={docId ? `/documents/${docId}` : "/dashboard"}
        />

        {/* Chat Content */}
        <div style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
          backgroundColor: "#fff"
        }}>
          {/* Session History Sidebar */}
          <div style={{
            width: "300px",
            borderRight: "1px solid #e2e8f0",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#f8fafc"
          }}>
            <div style={{ padding: "20px", borderBottom: "1px solid #e2e8f0" }}>
              <button
                onClick={handleNewSession}
                style={{
                  width: "100%",
                  padding: "10px",
                  backgroundColor: "#2170e4",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "600",
                  cursor: "pointer"
                }}>
                + New Session
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
              {sessions.length === 0 ? (
                <div style={{
                  padding: "12px",
                  borderRadius: "8px",
                  backgroundColor: "white",
                  border: "1px solid #e2e8f0",
                  fontSize: "13px",
                  color: "#64748b",
                  textAlign: "center",
                  marginTop: "20px"
                }}>
                  No recent study sessions
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {sessions.map((session) => (
                    <div
                      key={session.id}
                      onClick={() => {
                        setActiveSessionId(session.id);
                        loadSession(session.id);
                      }}
                      style={{
                        padding: "12px",
                        borderRadius: "8px",
                        backgroundColor: activeSessionId === session.id ? "white" : "transparent",
                        border: activeSessionId === session.id ? "1px solid #2170e4" : "1px solid transparent",
                        fontSize: "13px",
                        color: activeSessionId === session.id ? "#1a1a1a" : "#64748b",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }}>
                      {session.title}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actual Chat Window */}
          <div style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "var(--bg-surface)",
            position: "relative"
          }}>
            {/* Messages Area */}
            <div style={{
              flex: 1,
              overflowY: "auto",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px"
            }}>
              {messages.length === 0 && (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "var(--fg-muted)",
                  textAlign: "center",
                  gap: "12px"
                }}>
                  <div style={{ fontSize: "48px" }}>🤖</div>
                  <div style={{ fontSize: "18px", fontWeight: "500", color: "var(--fg-primary)" }}>Ready to help you study!</div>
                  <div style={{ fontSize: "14px" }}>Ask a question about your documents or a specific topic.</div>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div key={idx} style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                  gap: "4px"
                }}>
                  <div style={{
                    maxWidth: "70%",
                    padding: "12px 16px",
                    borderRadius: msg.role === "user" ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                    backgroundColor: msg.role === "user" ? "var(--accent)" : "var(--bg-surface-alt)",
                    color: msg.role === "user" ? "white" : "var(--fg-primary)",
                    fontSize: "15px",
                    lineHeight: "1.5",
                    boxShadow: "0 2px 4px var(--shadow)"
                  }}>
                    {msg.content}
                  </div>
                  <span style={{ fontSize: "11px", color: "var(--fg-muted)", margin: "0 4px" }}>
                    {msg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Composer */}
            <div style={{
              padding: "24px",
              borderTop: "1px solid var(--border)",
              backgroundColor: "var(--bg-surface)"
            }}>
              <div style={{
                display: "flex",
                gap: "12px",
                maxWidth: "800px",
                margin: "0 auto",
                alignItems: "center"
              }}>
                <div style={{
                  flex: 1,
                  position: "relative"
                }}>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={activeSessionId ? "Ask a question..." : "Please start a session first..."}
                    disabled={!activeSessionId}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      borderRadius: "12px",
                      border: "1px solid var(--border)",
                      fontSize: "15px",
                      outline: "none",
                      boxSizing: "border-box",
                      boxShadow: "0 2px 4px var(--shadow)",
                      backgroundColor: !activeSessionId ? "var(--bg-surface-alt)" : "var(--bg-surface)",
                      color: "var(--fg-primary)"
                    }}
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!activeSessionId || isLoading}
                  style={{
                    backgroundColor: (!activeSessionId || isLoading) ? "var(--fg-muted)" : "var(--accent)",
                    color: "white",
                    padding: "12px 20px",
                    borderRadius: "12px",
                    border: "none",
                    fontWeight: "600",
                    cursor: (!activeSessionId || isLoading) ? "not-allowed" : "pointer",
                    fontSize: "14px",
                    transition: "background 0.2s"
                  }}
                >
                  {isLoading ? "..." : "Send"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
