"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { documentsApi } from "@/lib/api/documents";
import { chatApi } from "@/lib/api/chat";
import { Document } from "@/types";
import type { ChatSessionMessage } from "@/types/chat";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export default function DocumentWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Chat State
  const [messages, setMessages] = useState<ChatSessionMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I'm your academic assistant. I've analyzed this document. What would you like to know about it?`,
      id: "init-id" as any,
      session_id: "",
      created_at: new Date().toISOString(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    async function fetchDocument() {
      setIsLoading(true);
      try {
        const data = await documentsApi.get(id);
        if (!data) {
          setError("Document not found");
        } else {
          setDocument(data);
        }
      } catch (e) {
        setError("An error occurred while fetching the document");
      } finally {
        setIsLoading(false);
      }
    }
    if (id) fetchDocument();
  }, [id]);

  useEffect(() => {
    async function fetchPdf() {
      try {
        const res = await documentsApi.getContent(id);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const page = searchParams.get("page");
        const anchor = page ? `#page=${page}&navpanes=0` : `#navpanes=0`;
        setPdfUrl(`${url}${anchor}`);
      } catch (e) {
        console.error("Failed to load PDF content", e);
        setError("Failed to load PDF content. The file may be corrupted or unavailable.");
      }
    }
    if (id && document) fetchPdf();
  }, [id, document, searchParams]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userQuery = chatInput.trim();
    setChatInput("");
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setIsTyping(true);

    try {
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const session = await chatApi.createSession({
          title: `Analysis of ${document?.original_filename || document?.filename}`,
          document_id: id,
        });
        currentSessionId = session.id;
        setSessionId(session.id);
      }
      const response = await chatApi.sendMessage(currentSessionId, {
        query: userQuery,
        document_id: id,
      });
      setMessages(prev => [...prev, response.assistant_message]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        role: 'assistant' as const,
        content: err.detail || err.message || "I'm sorry, I encountered an error while analyzing the document.",
        id: "error-id" as any,
        session_id: sessionId || "",
        created_at: new Date().toISOString(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
    }
  };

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
        const page = source.page_number || 1;
        parts.push(
          <a
            key={match.index}
            href={`/documents/${source.document_id}?page=${page}`}
            className="text-[var(--accent)] font-semibold hover:underline"
            onClick={(e) => {
              e.preventDefault();
              router.push(`/documents/${source.document_id}?page=${page}`);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[var(--bg-canvas)]">
        <p className="text-[var(--fg-secondary)]">Loading document...</p>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[var(--bg-canvas)]">
        <h1 className="text-2xl font-bold text-[var(--fg-primary)] mb-2">Document Not Found</h1>
        <Button onClick={() => router.push("/documents")}>Return to Library</Button>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          title={document.original_filename || document.filename}
          showBackButton
          backPath="/documents"
        />
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="flex flex-col gap-6 max-w-6xl mx-auto">
            {/* Document Viewer */}
            <Card className="h-[70vh] bg-white shadow-inner overflow-hidden rounded-xl border-none">
              {pdfUrl ? (
                <iframe
                  src={pdfUrl}
                  className="w-full h-full border-none"
                  title="PDF Viewer"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
                  <div className="text-4xl">📄</div>
                  <p>{error ? error : "Loading PDF Content..."}</p>
                </div>
              )}
            </Card>

            {/* Document Intelligence / Insights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <section className="md:col-span-2">
                <SectionHeader title="Document Intelligence" />
                <Card className="mt-4 p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-2xl">✨</div>
                    <div>
                      <h4 className="font-semibold text-[var(--fg-primary)] mb-2">AI-Generated Summary</h4>
                      <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                        This document provides a comprehensive overview of the core concepts.
                        AcademicOS will surface a specific summary here once the document is fully processed.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              <section>
                <SectionHeader title="Metadata" />
                <Card className="mt-4 p-6 flex flex-col gap-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--fg-muted)]">Subject</span>
                    <span className="text-[var(--fg-primary)] font-medium">{document.document_metadata?.subject || "Not specified"}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--fg-muted)]">Semester</span>
                    <span className="text-[var(--fg-primary)] font-medium">{document.document_metadata?.semester || "Not specified"}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--fg-muted)]">Type</span>
                    <span className="text-[var(--fg-primary)] font-medium">{document.document_type || "Other"}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--fg-muted)]">Pages</span>
                    <span className="text-[var(--fg-primary)] font-medium">{document.page_count || "—"}</span>
                  </div>
                </Card>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insight Drawer (Persistent) */}
      <div className="w-96 bg-[var(--bg-surface)] border-l border-[var(--border)] flex flex-col shrink-0">
        <div className="p-4 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🤖</span>
            <span className="font-bold text-sm text-[var(--fg-primary)]">Document AI</span>
          </div>
          <Badge variant="info">Active</Badge>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
              <div className={`
                p-3 rounded-2xl text-xs max-w-[90%] leading-relaxed shadow-sm
                ${msg.role === "user"
                  ? "bg-[var(--accent)] text-white rounded-tr-none"
                  : "bg-[var(--bg-surface-alt)] text-[var(--fg-primary)] rounded-tl-none border border-[var(--border)]"}
              `}>
                {renderMessageContent(msg)}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="text-xs text-[var(--fg-muted)] animate-pulse">AI is thinking...</div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-surface-elevated)]">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Ask about this file..."
              className="flex-1 px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-canvas)] text-[var(--fg-primary)] text-xs outline-none focus:border-[var(--accent)] transition-all"
            />
            <Button variant="primary" size="sm" type="submit" className="px-3">
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
