"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { documentsApi } from "@/lib/api/documents";
import { Document, DOCUMENT_TYPE_LABELS } from "@/types";
import { useAuth } from "@/lib/hooks/useAuth";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  Button,
  Card,
  Badge,
  SectionHeader,
  EmptyState,
  Skeleton,
  KnowledgeStat,
  AIInsightCard,
  ConceptChip
} from "@/components/ui";

export default function DocumentsPage() {
  const router = useRouter();
  const { status } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("All");

  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const filterCategories = ["All", "Lecture Notes", "Textbooks", "Assignments", "PYQs", "Research", "Other"];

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
        setError("Failed to load documents");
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
      setUploadStatus({ type: 'error', message: e.message || 'Failed to upload document' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = (doc.original_filename || doc.filename).toLowerCase().includes(searchQuery.toLowerCase());

    let matchesFilter = true;
    if (activeFilter !== "All") {
      const typeLabel = DOCUMENT_TYPE_LABELS[doc.document_type || "other"];
      matchesFilter = typeLabel === activeFilter;
    }

    return matchesSearch && matchesFilter;
  });

  if (status === "loading" || isLoading) {
    return (
      <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
        <div className="hidden lg:flex w-64 bg-[var(--bg-surface-alt)] text-[var(--fg-primary)] flex-col p-6 gap-8 shrink-0 border-r border-[var(--border)]">
          <div className="text-xl font-bold tracking-tight text-[var(--fg-primary)]">AcademicOS</div>
          <nav className="flex flex-col gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="px-3 py-2 rounded-md text-sm font-medium text-[var(--fg-secondary)]"><div className="h-4 w-24 bg-[var(--border-muted)] rounded" /></div>
            ))}
          </nav>
        </div>
        <div className="flex-1 p-8 flex flex-col gap-8">
          <Skeleton height={60} width="300px" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton height={180} />
            <Skeleton height={180} />
            <Skeleton height={180} />
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Courses", path: "/courses" },
    { label: "Documents", path: "/documents" },
    { label: "Knowledge", path: "/knowledge" },
    { label: "Chat", path: "/chat" },
  ];

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          title="Academic Library"
          onMenuToggle={() => setIsSidebarOpen(true)}
        />

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {/* Upload Status Toast */}
          {uploadStatus && (
            <div className="fixed top-20 right-8 p-4 rounded-lg shadow-lg z-50 flex items-center gap-3 animate-in slide-in-from-right duration-300">
              <div className={`p-1 rounded-full ${uploadStatus.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white text-xs`}>
                {uploadStatus.type === 'success' ? '✓' : '✕'}
              </div>
              <span className={`text-sm font-medium ${uploadStatus.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                {uploadStatus.message}
              </span>
              <button onClick={() => setUploadStatus(null)} className="text-gray-400 hover:text-gray-600 ml-2">✕</button>
            </div>
          )}

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf,.docx,.pptx,.txt"
          />

          {/* Header Area */}
          <div className="flex flex-col gap-6 mb-10">
            <div className="flex justify-between items-end flex-col sm:flex-row gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-[var(--fg-primary)] mb-1">
                  Academic Library
                </h1>
                <p className="text-[var(--fg-secondary)] text-sm md:text-base">
                  Your academic knowledge base.
                </p>
              </div>
              <Button onClick={handleUploadClick} disabled={isUploading}>
                {isUploading ? "Uploading..." : "+ Upload Document"}
              </Button>
            </div>

            {/* Library Intelligence Summary */}
            <div className="flex flex-col gap-6 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <KnowledgeStat
                  label="Documents Indexed"
                  value={documents.length.toString()}
                  icon="📚"
                />
                <KnowledgeStat
                  label="Concepts Extracted"
                  value="0"
                  icon="🧠"
                  trend="processing..."
                />
                <KnowledgeStat
                  label="Knowledge Density"
                  value="Low"
                  icon="📈"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AIInsightCard
                  title="Library Insight"
                  insight={`AcademicOS is currently indexing ${documents.length} documents. As you add more, I will begin surfacing conceptual overlaps and gaps.`}
                  icon="✨"
                />
                <AIInsightCard
                  title="Intelligence Status"
                  insight="RAG pipeline is active. All uploaded documents are being vectorized for semantic search."
                  type="optimization"
                  icon="⚙️"
                />
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative w-full max-w-3xl">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg opacity-50">🔍</span>
              <input
                type="text"
                placeholder="Search documents, concepts, formulas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--fg-primary)] outline-none focus:border-[var(--accent)] transition-all shadow-sm"
              />
            </div>

            {/* Category Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {filterCategories.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`
                    px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap
                    ${activeFilter === filter
                      ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                      : "bg-transparent text-[var(--fg-secondary)] border-[var(--border)] hover:bg-[var(--bg-surface-alt)]"}
                  `}
                  style={{ border: '1px solid' }}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Document List */}
          <div className="flex flex-col gap-3">
            {filteredDocuments.length > 0 ? (
              filteredDocuments.map((doc) => (
                <Link key={doc.id} href={`/documents/${doc.id}`} className="block">
                  <Card
                    className="p-3 hover:border-[var(--accent)] transition-all cursor-pointer group flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg bg-[var(--bg-surface-alt)] flex items-center justify-center text-lg shrink-0 border border-[var(--border)]">
                        📄
                      </div>
                      <div className="flex flex-col gap-0.5 overflow-hidden">
                        <span className="text-sm font-semibold text-[var(--fg-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
                          {doc.original_filename || doc.filename}
                        </span>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--fg-secondary)]">
                          <span className="font-medium">{doc.document_metadata?.subject || "General"}</span>
                          <span>&middot;</span>
                          <span>{doc.created_at ? new Date(doc.created_at).toLocaleDateString() : "Recently added"}</span>
                          {doc.page_count && (
                            <>
                              <span>&middot;</span>
                              <span>{doc.page_count} pages</span>
                            </>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          <ConceptChip label="Indexing..." />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant="default">{DOCUMENT_TYPE_LABELS[doc.document_type || "other"]}</Badge>
                      <Button variant="ghost" size="sm" className="text-xs px-3">
                        Open
                      </Button>
                    </div>
                  </Card>
                </Link>
              ))
            ) : (
              <EmptyState
                title="No documents found"
                description="Try adjusting your search or filter to find what you're looking for."
                className="py-20"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
