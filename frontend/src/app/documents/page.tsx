"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { documentsApi } from "@/lib/api/documents";
import { Document, DOCUMENT_TYPE_LABELS } from "@/types";
import { useAuth } from "@/lib/hooks/useAuth";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils/cn";
import {
  Button,
  Card,
  Badge,
  EmptyState,
  Skeleton,
  Modal,
  Input,
  Notification,
} from "@/components/ui";

function DocumentListItem({ doc, onDelete, onNotify }: { doc: Document; onDelete: () => void; onNotify: (type: 'success' | 'error', message: string) => void }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  async function confirmDelete() {
    setIsConfirmOpen(false);
    setIsDeleting(true);
    try {
      await documentsApi.remove(doc.id);
      onNotify('success', `Document "${doc.original_filename || doc.filename}" deleted successfully`);
      onDelete();
    } catch (e) {
      onNotify('error', 'Failed to delete document');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Link href={`/documents/${doc.id}`} className="block">
        <Card className="p-4 hover:border-[var(--accent)] transition-all cursor-pointer group flex items-center justify-between bg-[var(--bg-surface)] border-[var(--border)]">
          <div className="flex items-center gap-4 overflow-hidden">
            <div className="w-12 h-12 rounded-lg bg-[var(--bg-surface-elevated)] flex items-center justify-center text-xl shrink-0 border border-[var(--border)] group-hover:border-[var(--accent)] transition-colors">
              {/* Simple file type icon mapping */}
              {doc.document_type === 'lecture_notes' ? '📝' :
               doc.document_type === 'textbook' ? '🎓' :
               doc.document_type === 'previous_year_question' ? '⏳' :
               doc.document_type === 'assignment' ? '✍️' : '📄'}
            </div>
            <div className="flex flex-col gap-1 overflow-hidden">
              <span className="text-sm font-bold text-[var(--fg-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
                {doc.original_filename || doc.filename}
              </span>
              <div className="flex items-center gap-2 text-[11px] text-[var(--fg-secondary)]">
                <span className="font-medium">{doc.document_metadata?.subject || "General"}</span>
                <span className="opacity-50">&middot;</span>
                <span>{doc.created_at ? new Date(doc.created_at).toLocaleDateString() : "Recently added"}</span>
                {doc.page_count && (
                  <>
                    <span className="opacity-50">&middot;</span>
                    <span>{doc.page_count} pages</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsConfirmOpen(true);
              }}
              className="p-2 text-[var(--fg-muted)] hover:text-red-500 transition-colors rounded-md hover:bg-red-500/10 opacity-0 group-hover:opacity-100"
              title="Delete Document"
            >
              ✕
            </button>
            <Badge variant="default" className="text-[10px] uppercase tracking-wider">
              {DOCUMENT_TYPE_LABELS[doc.document_type || "other"]}
            </Badge>
            <Button variant="ghost" size="sm" className="text-xs px-3 opacity-0 group-hover:opacity-100 transition-opacity">
              Open
            </Button>
          </div>
        </Card>
      </Link>

      <Modal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title="Delete Document"
      >
        <div className="flex flex-col gap-6">
          <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
            Are you sure you want to delete <span className="text-[var(--fg-primary)] font-semibold">{doc.original_filename || doc.filename}</span>? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" size="sm" onClick={() => setIsConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="bg-red-500 hover:bg-red-600 text-white"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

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
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);


  const filterCategories = ["All", "Lecture Notes", "Textbooks", "Assignments", "PYQs", "Research", "Other"];

  async function loadDocuments() {
    if (status !== "authenticated") return;
    try {
      const data = await documentsApi.list();
      setDocuments(data);
    } catch (e: any) {
      console.error("Failed to load documents", e);
      setError("Failed to load documents");
    }
  }

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    async function initialLoad() {
      if (status !== "authenticated") return;
      setIsLoading(true);
      try {
        await loadDocuments();
      } finally {
        setIsLoading(false);
      }
    }
    initialLoad();
  }, [status, router]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setNotification(null);

    try {
      await documentsApi.upload(file);
      setNotification({ type: 'success', message: 'Document uploaded successfully!' });
      await loadDocuments();
    } catch (e: any) {
      console.error("Upload failed", e);
      setNotification({ type: 'error', message: e.message || 'Failed to upload document' });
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
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <div className="flex-1 p-8 flex flex-col gap-8">
          <Skeleton height={60} width="300px" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton height={100} />
            <Skeleton height={100} />
            <Skeleton height={100} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          title="Academic Library"
        />

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {notification && (
            <Notification
              type={notification.type}
              message={notification.message}
              onClose={() => setNotification(null)}
            />
          )}

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf,.docx,.pptx,.txt"
          />

          {/* Header Area */}
          <div className="flex flex-col gap-8 mb-12">
            <div className="flex justify-between items-start flex-col sm:flex-row gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold text-[var(--fg-primary)] tracking-tight">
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

            {/* Prominent Search Bar */}
            <div className="relative w-full max-w-4xl">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg opacity-50">🔍</span>
              <input
                type="text"
                placeholder="Search documents, concepts, formulas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--fg-primary)] outline-none focus:border-[var(--accent)] transition-all shadow-sm text-lg"
              />
            </div>

            {/* Category Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {filterCategories.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap border",
                    activeFilter === filter
                      ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                      : "bg-transparent text-[var(--fg-secondary)] border-[var(--border)] hover:bg-[var(--bg-surface-alt)]"
                  )}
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
                <DocumentListItem key={doc.id} doc={doc} onDelete={loadDocuments} onNotify={(type, msg) => setNotification({ type, message: msg })} />
              ))
            ) : (
              <EmptyState
                title="Your academic library is empty"
                description="Upload lecture notes, textbooks, assignments, PYQs, and other study material to build your AcademicOS knowledge base."
                action={<Button onClick={handleUploadClick}>Upload Document</Button>}
                className="py-20"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
