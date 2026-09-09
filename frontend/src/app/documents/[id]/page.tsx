"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { documentsApi } from "@/lib/api/documents";
import { chatApi } from "@/lib/api/chat";
import { Document } from "@/types";
import { TopBar } from "@/components/layout/TopBar";

export default function DocumentWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'metadata'>('summary');
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Chat State
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([
    { role: 'assistant', content: `Hello! I'm your academic assistant. I've analyzed ${id ? 'this document' : 'the file'}. What would you like to know about it?` }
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

    if (id) {
      fetchDocument();
    }
  }, [id]);

  useEffect(() => {
    async function fetchPdf() {
      try {
        const res = await documentsApi.getContent(id);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        setPdfUrl(`${url}#navpanes=0`);
      } catch (e) {
        console.error("Failed to load PDF content", e);
      }
    }

    if (id && document) {
      fetchPdf();
    }

    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [id, document]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    if (document && document.upload_status !== 'ready') {
      setMessages(prev => [...prev, {
        role: 'user',
        content: chatInput.trim()
      }]);
      setChatInput("");
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Your document is currently ${document.upload_status}. Please wait a few moments for the AI to finish analyzing it before asking questions.`
      }]);
      return;
    }

    const userQuery = chatInput.trim();
    setChatInput("");
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);

    setIsTyping(true);

    try {
      let currentSessionId = sessionId;

      // 1. Ensure we have a session for this document
      if (!currentSessionId) {
        const session = await chatApi.createSession({
          title: `Analysis of ${document?.original_filename || document?.filename}`,
          document_id: id,
        });
        currentSessionId = session.id;
        setSessionId(session.id);
      }

      // 2. Send the query through the RAG pipeline
      const response = await chatApi.sendMessage(currentSessionId, {
        query: userQuery,
        document_id: id,
      });

      // 3. Add the AI's response to the chat
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.assistant_message.content
      }]);
    } catch (err: any) {
      console.error("Chat error:", err);
      const errorMessage = err.detail || err.message || "I'm sorry, I encountered an error while analyzing the document. Please try again.";
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: errorMessage
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleUpdateMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);

    const payload = {
      document_metadata: {
        subject: formData.get("subject") as string,
        semester: formData.get("semester") as string,
      },
      document_type: formData.get("document_type") as any,
    };

    try {
      setIsLoading(true);
      await documentsApi.update(id, payload);
      setDocument(prev => prev ? { ...prev, ...payload } : null);
      setIsModalOpen(false);
      alert("Changes saved successfully!");
    } catch (e: any) {
      alert("Failed to update metadata: " + e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDocument = async () => {
    try {
      setIsLoading(true);
      await documentsApi.remove(id);
      alert("Document deleted successfully!");
      router.push("/documents");
    } catch (e: any) {
      alert("Failed to delete document: " + e.message);
    } finally {
      setIsLoading(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f0f2f5",
        fontFamily: "sans-serif"
      }}>
        <p style={{ color: "#666", fontSize: "16px" }}>Loading document...</p>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f0f2f5",
        fontFamily: "sans-serif"
      }}>
        <h1 style={{ fontSize: "24px", color: "#1a1a1a", marginBottom: "8px" }}>Document Not Found</h1>
        <p style={{ color: "#666", marginBottom: "24px" }}>The document you are looking for doesn't exist or has been moved.</p>
        <button
          onClick={() => router.push("/documents")}
          style={{
            padding: "10px 20px",
            backgroundColor: "#2170e4",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600"
          }}
        >
          Return to Library
        </button>
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: "#f0f2f5",
      minHeight: "100vh",
      width: "100vw",
      fontFamily: "sans-serif",
      position: "relative"
    }}>
      {/* Utility Bar */}
      <TopBar
        title={document.original_filename || document.filename}
        showBackButton
        backPath="/documents"
      >
        <button
          onClick={() => setIsModalOpen(true)}
          style={{
            padding: "8px 16px",
            backgroundColor: "white",
            border: "1px solid #ddd",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            color: "#444"
          }}
        >
          Properties
        </button>
        <button
          onClick={() => setIsDeleteModalOpen(true)}
          style={{
            padding: "8px 16px",
            backgroundColor: "transparent",
            border: "1px solid #fee2e2",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            color: "#ef4444",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#fee2e2"}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
        >
          Delete
        </button>
        <button
          onClick={() => setIsDrawerOpen(true)}
          style={{
            padding: "8px 16px",
            backgroundColor: "#2170e4",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600"
          }}
        >
          Chat with Document
        </button>
      </TopBar>

      {/* Main Content Area */}
      <div style={{
        marginTop: "64px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "40px 20px",
        gap: "32px"
      }}>
        {/* The Document Viewer (Center) */}
        <div style={{
          width: "100%",
          maxWidth: "1200px",
          backgroundColor: "white",
          borderRadius: "16px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
          minHeight: "85vh",
          position: "relative",
          border: "1px solid #e2e8f0",
          overflow: "hidden"
        }}>
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            minHeight: "85vh",
            padding: "0",
            color: "#94a3b8",
            textAlign: "center",
            position: "relative"
          }}>
            {pdfUrl ? (
              <iframe
                src={pdfUrl}
                style={{
                  width: "100%",
                  height: "100%",
                  minHeight: "85vh",
                  border: "none"
                }}
                title="PDF Viewer"
              />
            ) : (
              <div style={{ padding: "60px" }}>
                <div style={{ fontSize: "64px", marginBottom: "24px" }}>📄</div>
                <h2 style={{ fontSize: "20px", fontWeight: "600", color: "#444", marginBottom: "8px" }}>
                  Loading Document...
                </h2>
                <p style={{ fontSize: "14px", maxWidth: "400px", lineHeight: "1.5" }}>
                  Fetching the content of <strong style={{ color: "#444" }}>{document.original_filename || document.filename}</strong>.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Hybrid Bottom Panel */}
        <div style={{
          width: "100%",
          maxWidth: "1200px",
          backgroundColor: "white",
          borderRadius: "16px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
          border: "1px solid #e2e8f0",
          overflow: "hidden"
        }}>
          <div style={{
            display: "flex",
            borderBottom: "1px solid #e2e8f0",
            backgroundColor: "#fafafa"
          }}>
            <button
              onClick={() => setActiveTab('summary')}
              style={{
                padding: "12px 24px",
                border: "none",
                backgroundColor: activeTab === 'summary' ? "white" : "transparent",
                color: activeTab === 'summary' ? "#2170e4" : "#666",
                fontWeight: activeTab === 'summary' ? "600" : "400",
                cursor: "pointer",
                borderRight: "1px solid #e2e8f0",
                fontSize: "14px",
                transition: "all 0.2s",
                borderBottom: activeTab === 'summary' ? "2px solid #2170e4" : "none"
              }}
            >
              Quick Summary
            </button>
            <button
              onClick={() => setActiveTab('metadata')}
              style={{
                padding: "12px 24px",
                border: "none",
                backgroundColor: activeTab === 'metadata' ? "white" : "transparent",
                color: activeTab === 'metadata' ? "#2170e4" : "#666",
                fontWeight: activeTab === 'metadata' ? "600" : "400",
                cursor: "pointer",
                fontSize: "14px",
                transition: "all 0.2s",
                borderBottom: activeTab === 'metadata' ? "2px solid #2170e4" : "none"
              }}
            >
              Academic Metadata
            </button>
          </div>

          <div style={{ padding: "24px" }}>
            {activeTab === 'summary' ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "16px" }}>✨</span>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: "#1a1a1a" }}>AI Summary</span>
                </div>
                <p style={{ fontSize: "14px", color: "#666", lineHeight: "1.6", margin: 0 }}>
                  This document provides a comprehensive overview of the core concepts mentioned in the file.
                  It outlines the primary theoretical framework, key methodology used in the research,
                  and summarizes the final conclusions for quick academic reference.
                </p>
              </div>
            ) : (
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "20px"
              }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>Subject</span>
                  <span style={{ fontSize: "14px", color: "#1a1a1a", fontWeight: "600" }}>{document.document_metadata?.subject || "Not specified"}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>Semester</span>
                  <span style={{ fontSize: "14px", color: "#1a1a1a", fontWeight: "600" }}>{document.document_metadata?.semester || "Not specified"}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>Document Type</span>
                  <span style={{ fontSize: "14px", color: "#1a1a1a", fontWeight: "600" }}>{document.document_type || "Other"}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>Upload Date</span>
                  <span style={{ fontSize: "14px", color: "#1a1a1a", fontWeight: "600" }}>{document.created_at ? new Date(document.created_at).toLocaleDateString() : "Unknown"}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Chat Drawer */}
      {isDrawerOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "35%",
          backgroundColor: "white",
          boxShadow: "-5px 0 25px rgba(0,0,0,0.1)",
          zIndex: 200,
          display: "flex",
          flexDirection: "column",
          transition: "transform 0.3s ease-out",
          animation: "slideIn 0.3s ease-out"
        }}>
          <style>{`
            @keyframes slideIn {
              from { transform: translateX(100%); }
              to { transform: translateX(0); }
            }
          `}</style>
          <div style={{
            padding: "20px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "white"
          }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontWeight: "bold", fontSize: "16px", color: "#1a1a1a" }}>AI Assistant</span>
              <span style={{ fontSize: "12px", color: "#2170e4", fontWeight: "500" }}>
                Context: {document.original_filename || document.filename}
              </span>
            </div>
            <button onClick={() => setIsDrawerOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", color: "#666" }}>✕</button>
          </div>

          <div style={{
            flex: 1,
            padding: "20px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            backgroundColor: "#fcfcfc"
          }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                display: "flex",
                flexDirection: "column",
                alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                gap: "4px"
              }}>
                <div style={{
                  maxWidth: "80%",
                  padding: "10px 14px",
                  borderRadius: msg.role === 'user' ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                  backgroundColor: msg.role === 'user' ? "#2170e4" : "white",
                  color: msg.role === 'user' ? "white" : "#444",
                  fontSize: "14px",
                  lineHeight: "1.5",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                  border: msg.role === 'assistant' ? "1px solid #e2e8f0" : "none"
                }}>
                  {msg.content}
                </div>
                <span style={{ fontSize: "10px", color: "#94a3b8", margin: "0 4px" }}>
                  {msg.role === 'user' ? 'You' : 'Academic AI'}
                </span>
              </div>
            ))}
            {isTyping && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                color: "#94a3b8",
                fontSize: "12px",
                marginLeft: "8px"
              }}>
                <div className="dot-typing">AI is thinking...</div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div style={{
            padding: "20px",
            borderTop: "1px solid #e2e8f0",
            backgroundColor: "white"
          }}>
            <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about this document..."
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                  fontSize: "14px",
                  outline: "none"
                }}
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isTyping}
                style={{
                  padding: "0 16px",
                  backgroundColor: "#2170e4",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  transition: "all 0.2s"
                }}
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Metadata Modal */}
      {isModalOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(4px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 300,
          fontFamily: "sans-serif"
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "20px",
            width: "450px",
            padding: "32px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
            position: "relative"
          }}>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <h2 style={{ fontSize: "22px", fontWeight: "bold", color: "#1a1a1a", margin: 0 }}>Edit Document Properties</h2>
              <p style={{ fontSize: "14px", color: "#666", marginTop: "8px" }}>Update the academic metadata for this file</p>
            </div>

            <form onSubmit={handleUpdateMetadata} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "#444" }}>Subject</label>
                <input
                  type="text"
                  name="subject"
                  defaultValue={document.metadata?.subject || ""}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "#444" }}>Semester</label>
                <input
                  type="text"
                  name="semester"
                  defaultValue={document.metadata?.semester || ""}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "#444" }}>Document Type</label>
                <select
                  name="document_type"
                  defaultValue={document.type || "other"}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    fontSize: "14px",
                    outline: "none",
                    backgroundColor: "white"
                  }}
                >
                  <option value="lecture_notes">Lecture Notes</option>
                  <option value="textbook">Textbook</option>
                  <option value="presentation">Presentation</option>
                  <option value="assignment">Assignment</option>
                  <option value="previous_year_question">PYQ</option>
                  <option value="reference">Reference</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "white",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "500",
                    color: "#666"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "#2170e4",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600"
                  }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.4)",
          backdropFilter: "blur(4px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 300,
          fontFamily: "sans-serif"
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "20px",
            width: "400px",
            padding: "32px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
            textAlign: "center"
          }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚠️</div>
            <h2 style={{ fontSize: "22px", fontWeight: "bold", color: "#1a1a1a", marginBottom: "8px" }}>Delete Document?</h2>
            <p style={{ fontSize: "14px", color: "#666", marginBottom: "24px" }}>
              Are you sure you want to delete <strong style={{ color: "#1a1a1a" }}>{document.original_filename || document.filename}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                style={{
                  flex: 1,
                  padding: "12px",
                  backgroundColor: "white",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#666"
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteDocument}
                style={{
                  flex: 1,
                  padding: "12px",
                  backgroundColor: "#ef4444",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
