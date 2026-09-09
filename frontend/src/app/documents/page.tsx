"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { documentsApi } from "@/lib/api/documents";
import { Document } from "@/types";
import { useAuth } from "@/lib/hooks/useAuth";
import { TopBar } from "@/components/layout/TopBar";

export default function DocumentsPage() {
  const router = useRouter();
  const { status } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    async function loadDocuments() {
      if (status !== "authenticated") return;
      try {
        const data = await documentsApi.list();
        setDocuments(data);
      } catch (e: any) {
        console.error("Failed to load documents", e);
        if (e.status === 401) {
          router.push("/login");
        } else {
          setError("Failed to load documents");
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadDocuments();
  }, [status, router]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus(null);

    try {
      await documentsApi.upload(file);
      setUploadStatus({ type: 'success', message: 'Document uploaded successfully!' });

      const updatedDocs = await documentsApi.list();
      setDocuments(updatedDocs);
    } catch (e: any) {
      console.error("Upload failed", e);
      if (e.status === 401) {
        setUploadStatus({ type: 'error', message: 'Session expired. Please login again.' });
        setTimeout(() => router.push("/login"), 3000);
      } else {
        setUploadStatus({ type: 'error', message: e.message || 'Failed to upload document' });
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const mockDocuments = [
    {
      id: "doc-1",
      name: "Lec_04_Transformer_Basics.pdf",
      type: "lecture_notes",
      typeName: "Lecture Notes",
      subject: "Deep Learning",
      semester: "Sem 4",
      date: "2 days ago",
      size: "1.2 MB",
      color: "#2170e4"
    },
    {
      id: "doc-2",
      name: "PYQ_2023_Electrical_Machines.pdf",
      type: "previous_year_question",
      typeName: "PYQ",
      subject: "Electrical Machines",
      semester: "Sem 6",
      date: "1 week ago",
      size: "850 KB",
      color: "#f59e0b"
    },
    {
      id: "doc-3",
      name: "Chapter_3_Quantum_Mechanics.pdf",
      type: "textbook",
      typeName: "Textbook",
      subject: "Quantum Physics",
      semester: "Sem 3",
      date: "2 weeks ago",
      size: "15 MB",
      color: "#10b981"
    },
    {
      id: "doc-4",
      name: "Assignment_1_Linear_Algebra.docx",
      type: "assignment",
      typeName: "Assignment",
      subject: "Mathematics",
      semester: "Sem 2",
      date: "1 month ago",
      size: "420 KB",
      color: "#ef4444"
    },
    {
      id: "doc-5",
      name: "Research_Paper_Attention_Mechanism.pdf",
      type: "reference",
      typeName: "Reference",
      subject: "AI Research",
      semester: "Global",
      date: "3 months ago",
      size: "2.1 MB",
      color: "#8b5cf6"
    },
    {
      id: "doc-6",
      name: "Presentation_Final_Project.pptx",
      type: "presentation",
      typeName: "Presentation",
      subject: "Capstone Project",
      semester: "Sem 8",
      date: "Yesterday",
      size: "5.4 MB",
      color: "#06b6d4"
    },
  ];

  const displayDocs = documents.length > 0 ? documents : mockDocuments;

  if (status === "loading" || isLoading) {
    return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>Loading...</div>;
  }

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
      backgroundColor: "#f0f2f5",
      fontFamily: "sans-serif",
      margin: 0,
      padding: 0,
      overflow: "hidden"
    }}>
      {/* Sidebar */}
      <div style={{
        width: "260px",
        backgroundColor: "#1a1f2e",
        color: "white",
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
          color: "#fff"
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
                color: item.label === "Documents" ? "#fff" : "#94a3b8",
                backgroundColor: item.label === "Documents" ? "rgba(255,255,255,0.1)" : "transparent",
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
        <TopBar title="Academic Library" />

        {/* Page Content */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "32px",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
          position: "relative"
        }}>
          {/* Upload Status Toast */}
          {uploadStatus && (
            <div style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              padding: "12px 24px",
              borderRadius: "8px",
              backgroundColor: uploadStatus.type === 'success' ? '#dcfce7' : '#fee2e2',
              color: uploadStatus.type === 'success' ? '#166534' : '#991b1b',
              border: `1px solid ${uploadStatus.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
              fontSize: "14px",
              fontWeight: "500",
              zIndex: 1000,
              boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
              transition: "all 0.3s"
            }}>
              {uploadStatus.message}
              <button
                onClick={() => setUploadStatus(null)}
                style={{ marginLeft: "12px", background: "none", border: "none", cursor: "pointer", fontSize: "16px" }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
            accept=".pdf,.docx,.pptx,.txt"
          />

          {/* Search and Filter Header */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px"
          }}>
            <div style={{
              display: "flex",
              gap: "12px",
              alignItems: "center"
            }}>
              <div style={{
                flex: 1,
                position: "relative",
                display: "flex",
                alignItems: "center"
              }}>
                <span style={{
                  position: "absolute",
                  left: "12px",
                  color: "#94a3b8",
                  fontSize: "18px"
                }}>
                  🔍
                </span>
                <input
                  type="text"
                  placeholder="Search for a concept, formula, or document..."
                  style={{
                    width: "100%",
                    padding: "12px 12px 12px 40px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "15px",
                    outline: "none",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
                  }}
                />
              </div>
              <button
                onClick={handleUploadClick}
                disabled={isUploading}
                style={{
                  backgroundColor: isUploading ? "#94a3b8" : "#2170e4",
                  color: "white",
                  padding: "12px 20px",
                  borderRadius: "12px",
                  border: "none",
                  fontWeight: "600",
                  cursor: isUploading ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  whiteSpace: "nowrap"
                }}
              >
                {isUploading ? "Uploading..." : "+ Upload Document"}
              </button>
            </div>

            <div style={{
              display: "flex",
              gap: "8px",
              overflowX: "auto",
              paddingBottom: "4px"
            }}>
              {["All", "Lecture Notes", "Textbooks", "Assignments", "PYQs", "Research", "Other"].map((filter) => (
                <div
                  key={filter}
                  style={{
                    padding: "6px 16px",
                    borderRadius: "20px",
                    fontSize: "13px",
                    fontWeight: "500",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    backgroundColor: filter === "All" ? "#2170e4" : "white",
                    color: filter === "All" ? "white" : "#64748b",
                    border: "1px solid",
                    borderColor: filter === "All" ? "#2170e4" : "#e2e8f0",
                    transition: "all 0.2s"
                  }}
                >
                  {filter}
                </div>
              ))}
            </div>
          </div>

          {/* Document Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "20px"
          }}>
            {displayDocs.map((doc: any) => (
              <div key={doc.id || doc.name}
                onClick={() => router.push(`/documents/${doc.id || "mock-id"}`)}
                style={{
                backgroundColor: "white",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "8px",
                    backgroundColor: `${doc.color || '#ddd'}20`,
                    color: doc.color || '#666',
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                    fontWeight: "bold",
                    border: `1px solid ${doc.color || '#ddd'}40`
                  }}>
                    📄
                  </div>
                  <div style={{ overflow: "hidden" }}>
                    <div style={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#1a1a1a",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {doc.original_filename || doc.filename || doc.name}
                    </div>
                    <div style={{ fontSize: "12px", color: "#666" }}>
                      {doc.size || "Unknown"} • {doc.created_at ? new Date(doc.created_at).toLocaleDateString() : doc.date || "Unknown"}
                    </div>
                  </div>
                </div>

                <div style={{
                  display: "inline-block",
                  width: "fit-content",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: "700",
                  textTransform: "uppercase",
                  backgroundColor: `${doc.color || '#ddd'}15`,
                  color: doc.color || '#666',
                  border: `1px solid ${doc.color || '#ddd'}30`
                }}>
                  {doc.typeName || doc.type}
                </div>

                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "8px",
                  borderTop: "1px solid #f1f5f9"
                }}>
                  <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>
                    {doc.document_metadata?.subject || doc.subject || "Unknown"}
                  </span>
                  <span style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>
                    {doc.document_metadata?.semester || doc.semester || "Unknown"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
