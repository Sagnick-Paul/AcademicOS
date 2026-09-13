"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { chatApi } from "@/lib/api/chat";
import { coursesApi } from "@/lib/api/courses";
import { documentsApi } from "@/lib/api/documents";
import type { ChatSession, ChatSessionMessage, ChatSessionWithMessages } from "@/types/chat";
import { Course } from "@/types/course";
import { TopBar } from "@/components/layout/TopBar";
import {
  Button,
  Card,
  Badge,
  Skeleton,
  EmptyState,
  AIInsightCard,
  RecommendationCard,
  ConceptChip
} from "@/components/ui";

export default function ChatPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatSessionMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSessionLoading, setIsSessionLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function initChat() {
      try {
        const [sessionsList, coursesList] = await Promise.all([
          chatApi.listSessions(),
          coursesApi.list(),
        ]);
        setSessions(sessionsList);
        setCourses(coursesList.items);

        if (sessionsList.length > 0) {
          setActiveSessionId(sessionsList[0].id);
          await loadSession(sessionsList[0].id);
        }
      } catch (e) {
        console.error("Failed to initialize chat", e);
      }
    }
    initChat();
  }, []);

  async function loadSession(id: string) {
    setIsSessionLoading(true);
    try {
      const sessionWithMessages = await chatApi.getSession(id);
      setMessages(sessionWithMessages.messages);
      setActiveSessionId(id);
    } catch (e) {
      console.error("Failed to load session", e);
    } finally {
      setIsSessionLoading(false);
    }
  }

  const handleNewSession = async () => {
    try {
      const session = await chatApi.createSession({
        title: "New Study Session",
      });
      setActiveSessionId(session.id);
      setMessages([]);
      // We don't load session because it's new and empty
    } catch (e) {
      console.error("Failed to create session", e);
    }
  };

  async function handleDeleteSession(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation?")) return;

    try {
      await chatApi.deleteSession(id);
      setSessions(prev => prev.filter(s => s.id !== id));
      if (activeSessionId === id) {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch (e) {
      console.error("Failed to delete session", e);
      alert("Failed to delete conversation.");
    }
  }

  const handleSendMessage = async () => {
    if (!input.trim() || !activeSessionId) return;

    const userQuery = input;
    setInput("");

    // Optimistically add user message
    const userMsg = {
      role: "user" as const,
      content: userQuery,
      created_at: new Date().toISOString(),
      id: "temp-id" as any,
      session_id: activeSessionId,
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await chatApi.sendMessage(activeSessionId, {
        query: userQuery,
      });
      setMessages(prev => [
        ...prev.filter(m => m.id !== "temp-id"),
        response.user_message,
        response.assistant_message
      ]);
    } catch (e) {
      console.error("Chat error", e);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant" as const,
          content: "I'm sorry, I encountered an error connecting to the brain. Please try again.",
          id: "error-id" as any,
          session_id: activeSessionId || "",
          created_at: new Date().toISOString(),
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const renderMessageContent = (msg: ChatSessionMessage) => {
    if (msg.role !== "assistant" || !("sources" in msg) || !msg.sources || msg.sources.length === 0) {
      return msg.content;
    }

    const parts = [];
    let lastIndex = 0;
    const citationRegex = /\[(\d+)\]/g;
    let match;

    while ((match = citationRegex.exec(msg.content)) !== null) {
      parts.push(msg.content.substring(lastIndex, match.index));
      const citationIndex = parseInt(match[1], 10) - 1;
      const source = msg.sources[citationIndex];
      if (source && source.document_id) {
        parts.push(
          <a
            key={match.index}
            href={`/documents/${source.document_id}`}
            className="text-[var(--accent)] font-semibold hover:underline"
            onClick={(e) => {
              e.preventDefault();
              // Note: in real app, would use router.push
            }}
          >
            {match[0]}
          </a>
        );
      } else {
        parts.push(match[0]);
      }
      lastIndex = citationRegex.lastIndex;
    }
    parts.push(msg.content.substring(lastIndex));
    return parts;
  };

  const activeSession = sessions.find(s => s.id === activeSessionId);

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden font-sans">
      {/* SIDEBAR */}
      <div className="w-72 bg-[var(--bg-surface-alt)] text-[var(--fg-primary)] flex flex-col shrink-0 border-r border-[var(--border)]">
        <div className="p-6 flex flex-col gap-6">
          <div className="text-xl font-bold tracking-tight text-[var(--fg-primary)]">
            AcademicOS AI
          </div>
          <Button onClick={handleNewSession} className="w-full justify-start gap-2">
            <span>➕</span> New Conversation
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {/* RECENT SESSIONS */}
          <div className="mb-8">
            <h4 className="text-xs font-semibold text-[var(--fg-muted)] uppercase tracking-wider mb-3 px-2">
              Recent
            </h4>
            <div className="flex flex-col gap-1">
              {sessions.length === 0 ? (
                <div className="px-2 py-3 text-xs text-[var(--fg-muted)] italic">No recent sessions</div>
              ) : (
                sessions.map(session => (
                  <div
                    key={session.id}
                    onClick={() => loadSession(session.id)}
                    className={`
                      group px-3 py-2 rounded-md text-sm cursor-pointer transition-all flex items-center justify-between
                      ${activeSessionId === session.id
                        ? "bg-[var(--bg-surface)] text-[var(--fg-primary)] shadow-sm"
                        : "text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--fg-primary)]"}
                    `}
                  >
                    <div className="flex flex-col truncate mr-2">
                      <div className="font-medium truncate">{session.title}</div>
                      <div className="text-[10px] opacity-60 truncate">
                        {session.course_id ? "Course-linked" : "General"}
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-red-500/10 text-red-500 transition-all"
                      title="Delete conversation"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* COURSES QUICK ACCESS */}
          <div>
            <h4 className="text-xs font-semibold text-[var(--fg-muted)] uppercase tracking-wider mb-3 px-2">
              Courses
            </h4>
            <div className="flex flex-col gap-1">
              {courses.length === 0 ? (
                <div className="px-2 py-3 text-xs text-[var(--fg-muted)] italic">No courses found</div>
              ) : (
                courses.map(course => (
                  <div
                    key={course.id}
                    onClick={() => handleCourseSession(course.id)}
                    className="px-3 py-2 rounded-md text-sm cursor-pointer text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--fg-primary)] transition-all"
                  >
                    {course.name}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div className="flex-1 flex flex-row overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopBar
            title={activeSession ? activeSession.title : "AI Tutor"}
            showBackButton={false}
          />

          {/* Context Indicator */}
          <div className="bg-[var(--bg-surface)] border-b border-[var(--border)] px-8 py-3 flex items-center gap-3">
            <span className="text-xs font-semibold text-[var(--fg-muted)] uppercase tracking-wider">Context:</span>
            {activeSession?.course_id ? (
              <Badge variant="info">
                Course: {courses.find(c => c.id === activeSession.course_id)?.name || "Linked Course"}
              </Badge>
            ) : (
              <Badge variant="default">General Academic Knowledge</Badge>
            )}
            <div className="ml-auto flex gap-2">
               {/* Future Action Buttons like "Summarize" would go here */}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-6">
            {isSessionLoading ? (
              <div className="flex flex-col gap-4 max-w-3xl mx-auto w-full">
                <Skeleton height={60} />
                <Skeleton height={60} />
                <Skeleton height={60} />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center max-w-md mx-auto py-20">
                <div className="text-5xl mb-4">🤖</div>
                <h2 className="text-xl font-bold text-[var(--fg-primary)] mb-2">Welcome to AcademicOS AI</h2>
                <p className="text-sm text-[var(--fg-secondary)]">
                  I can help you analyze your documents, explain complex concepts, or prepare for exams using your specific academic data.
                </p>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto w-full flex flex-col gap-6">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                    <div className={`
                      p-4 rounded-2xl text-sm leading-relaxed shadow-sm
                      ${msg.role === "user"
                        ? "bg-[var(--accent)] text-white rounded-tr-none"
                        : "bg-[var(--bg-surface)] text-[var(--fg-primary)] rounded-tl-none border border-[var(--border)]"}
                    `}>
                      {renderMessageContent(msg)}

                      {/* Source Section */}
                      {msg.role === "assistant" && "sources" in msg && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-[var(--border)]">
                          <div className="text-[10px] font-bold text-[var(--fg-muted)] uppercase mb-2">Sources</div>
                          <div className="flex flex-col gap-1">
                            {msg.sources.map((src, sIdx) => (
                              <div key={sIdx} className="text-[11px] text-[var(--fg-secondary)] flex items-center gap-2">
                                <span className="text-[var(--accent)] font-bold">[{sIdx + 1}]</span>
                                <span>{src.document_title || `Document ${src.document_id.substring(0, 8)}`} {src.page_number ? `— p. ${src.page_number}` : ""}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="p-6 bg-[var(--bg-canvas)] border-t border-[var(--border)]">
            <div className="max-w-3xl mx-auto relative">
              <div className="flex gap-3 items-end bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-3 shadow-sm focus-within:border-[var(--accent)] transition-all">
                <div className="flex gap-1 pb-1">
                  <button className="p-2 rounded-lg text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-alt)] transition-colors" title="Attach Document">
                    📎
                  </button>
                </div>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Ask anything about your academic knowledge..."
                  className="flex-1 bg-transparent outline-none text-sm text-[var(--fg-primary)] resize-none py-2 max-h-32"
                  rows={1}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || isLoading}
                  className="rounded-xl"
                >
                  {isLoading ? "..." : "Send"}
                </Button>
              </div>
              <div className="text-center mt-2">
                <span className="text-[10px] text-[var(--fg-muted)]">
                  AcademicOS uses your documents and course materials to provide grounded answers.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Intelligence Panel */}
        <div className="w-80 bg-[var(--bg-surface-alt)] border-l border-[var(--border)] p-6 overflow-y-auto flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--fg-primary)] uppercase tracking-wider">Session Intelligence</h3>
            <Badge variant="info" className="text-[10px]">AI LIVE</Badge>
          </div>

          <div className="flex flex-col gap-4">
            <AIInsightCard
              title="Groundedness"
              insight={messages.length > 0 ? "Conversation is currently grounded in 3 sourced documents." : "Awaiting first query to establish grounding."}
              icon="🎯"
            />
            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-bold text-[var(--fg-muted)] uppercase tracking-wider mb-1">Session Concepts</h4>
              <div className="flex flex-wrap gap-2">
                {messages.length > 0 ? (
                  ["RAG Architecture", "Vector Embeddings", "Semantic Search"].map(c => (
                    <ConceptChip key={c} label={c} />
                  ))
                ) : (
                  <p className="text-xs text-[var(--fg-secondary)] italic">No concepts identified yet.</p>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-4 mt-4">
              <h4 className="text-xs font-bold text-[var(--fg-muted)] uppercase tracking-wider">AI Suggestions</h4>
              <RecommendationCard
                title="Deep Dive"
                description="You've mentioned 'Neural Networks' several times. Would you like a structured summary of all your notes on this?"
                actionLabel="Summarize Topic"
                onClick={() => {}}
                priority="medium"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
