"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { coursesApi } from "@/lib/api/courses";
import { documentsApi } from "@/lib/api/documents";
import { studyOutputsApi } from "@/lib/api/studyOutputs";
import { useAuthContext } from "@/lib/context/AuthContext";
import type { StudyOutput } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

export default function CourseWorkspace() {
  const { id } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", code: "", description: "" });
  const [contextNotification, setContextNotification] = useState<string | null>(null);
  const [revisionSheets, setRevisionSheets] = useState<StudyOutput[]>([]);
  const [isGeneratingSheet, setIsGeneratingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const authContext = useAuthContext();

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'documents', label: 'Documents', icon: '📂' },
    { id: 'lectures', label: 'Lectures', icon: '📝' },
    { id: 'pyqs', label: 'PYQs', icon: '⏳' },
    { id: 'assignments', label: 'Assignments', icon: '✍️' },
    { id: 'revision_sheet', label: 'Revision Sheet', icon: '📄' },
  ];

  useEffect(() => {
    coursesApi.get(id as string).then(setCourse).catch(console.error);
  }, [id]);

  useEffect(() => {
    documentsApi.list({ course_id: id as string }).then(setDocuments).catch(console.error);
  }, [id]);

  useEffect(() => {
    studyOutputsApi
      .list({ course_id: id as string })
      .then((res) => setRevisionSheets(res.items))
      .catch(console.error);
  }, [id]);

  const handleGenerateRevisionSheet = async () => {
    setIsGeneratingSheet(true);
    setSheetError(null);
    try {
      const created = await studyOutputsApi.generateRevisionSheet({
        course_id: id as string,
        title: `${course?.name || "Course"} Revision Sheet`,
      });
      setRevisionSheets((prev) => [created, ...prev]);
    } catch (err: any) {
      setSheetError(err?.detail || err?.message || "Failed to generate revision sheet.");
    } finally {
      setIsGeneratingSheet(false);
    }
  };

  const handleDeleteRevisionSheet = async (sheetId: string) => {
    try {
      await studyOutputsApi.remove(sheetId);
      setRevisionSheets((prev) => prev.filter((s) => s.id !== sheetId));
    } catch (err) {
      console.error("Failed to delete revision sheet", err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    // Don't allow uploading if not authenticated
    if (authContext.status !== "authenticated" || !authContext.user) {
      alert("Please log in to upload resources.");
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      await documentsApi.upload(file, { course_id: id as string });
      const updatedDocs = await documentsApi.list({ course_id: id as string });
      setDocuments(updatedDocs);
      alert("Resource uploaded successfully!");
    } catch (err: any) {
      console.error(err);
      alert(`Upload Error: ${err.detail || err.message || "Failed to upload resource."}`);
    } finally {
      setIsUploading(false);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDeleteCourse = async () => {
    setIsDeleting(true);
    try {
      await coursesApi.remove(id as string);
      router.push("/courses");
    } catch (e: any) {
      console.error("Failed to delete course", e);
      alert(e.message || "Failed to delete course.");
      setIsDeleting(false);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      await coursesApi.update(id as string, editForm);
      const updated = await coursesApi.get(id as string);
      setCourse(updated);
      setIsModalOpen(false);
      alert("Course updated!");
    } catch (e) {
      console.error(e);
      alert("Failed to update course");
    }
  };

  if (!course) return <div className="bg-[var(--bg-canvas)] h-screen flex items-center justify-center text-[var(--fg-secondary)]">Loading Course...</div>;

  const filteredDocs = (tabId: string) => {
    if (tabId === 'documents') return documents;
    if (tabId === 'lectures') return documents.filter(d => d.document_type === 'lecture_notes');
    if (tabId === 'pyqs') return documents.filter(d => d.document_type === 'previous_year_question');
    if (tabId === 'assignments') return documents.filter(d => d.document_type === 'assignment');
    return [];
  };

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] font-sans overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* COURSE HEADER */}
        <header className="bg-[var(--bg-surface)] border-b border-[var(--border)] px-8 py-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[var(--accent)] rounded-xl flex items-center justify-center text-2xl text-white shadow-lg">
              📚
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-[var(--fg-primary)]">{course.name}</h1>
                {course.code && <Badge variant="default">{course.code}</Badge>}
              </div>
              <p className="text-sm text-[var(--fg-secondary)] mt-1">
                Academic Workspace &middot; Updated {new Date(course.updated_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" size="sm" onClick={() => {
              setEditForm({ name: course.name, code: course.code || "", description: course.description || "" });
              setIsModalOpen(true);
            }}>
              Settings
            </Button>
            <Button variant="primary" size="sm" onClick={() => document.getElementById('course-upload')?.click()}>
              + Upload Resource
            </Button>
          </div>
        </header>

        {/* TABS NAVIGATION */}
        <div className="bg-[var(--bg-surface)] border-b border-[var(--border)] px-8 flex gap-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-4 text-sm font-medium transition-all relative
                ${activeTab === tab.id
                  ? "text-[var(--accent)]"
                  : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"}
              `}
            >
              <span className="flex items-center gap-2">
                <span>{tab.icon}</span> {tab.label}
              </span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]" />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-8 max-w-5xl mx-auto">
              <section>
                <SectionHeader title="Course Overview" />
                <Card className="mt-4 p-6">
                  <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-[var(--fg-secondary)]">Course Description</span>
                    </div>
                    <p className="text-sm text-[var(--fg-primary)] leading-relaxed">
                      {course.description || "No description provided for this course."}
                    </p>
                  </div>
                </Card>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <section className="md:col-span-2">
                  <SectionHeader title="Academic Resources" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <Card className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">📄</span>
                        <div className="flex flex-col">
                          <span className="text-xs text-[var(--fg-secondary)]">Total Documents</span>
                          <span className="font-bold text-[var(--fg-primary)]">{documents.length}</span>
                        </div>
                      </div>
                    </Card>
                    <Card className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">📝</span>
                        <div className="flex flex-col">
                          <span className="text-xs text-[var(--fg-secondary)]">Lectures</span>
                          <span className="font-bold text-[var(--fg-primary)]">{documents.filter(d => d.document_type === 'lecture_notes').length}</span>
                        </div>
                      </div>
                    </Card>
                    <Card className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">⏳</span>
                        <div className="flex flex-col">
                          <span className="text-xs text-[var(--fg-secondary)]">PYQs</span>
                          <span className="font-bold text-[var(--fg-primary)]">{documents.filter(d => d.document_type === 'previous_year_question').length}</span>
                        </div>
                      </div>
                    </Card>
                    <Card className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">✍️</span>
                        <div className="flex flex-col">
                          <span className="text-xs text-[var(--fg-secondary)]">Assignments</span>
                          <span className="font-bold text-[var(--fg-primary)]">{documents.filter(d => d.document_type === 'assignment').length}</span>
                        </div>
                      </div>
                    </Card>
                  </div>
                </section>
                <section>
                  <SectionHeader title="Recent Activity" />
                  <Card className="mt-4 p-4">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start gap-3 text-xs">
                        <div className="w-2 h-2 rounded-full bg-[var(--accent)] mt-1 shrink-0" />
                        <div className="flex flex-col">
                          <span className="text-[var(--fg-primary)] font-medium">Course Updated</span>
                          <span className="text-[var(--fg-secondary)]">{new Date(course.updated_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </section>
              </div>
            </div>
          )}

          {(activeTab === 'documents' || activeTab === 'lectures' || activeTab === 'pyqs' || activeTab === 'assignments') && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocs(activeTab).length > 0 ? filteredDocs(activeTab).map(doc => (
                <Card key={doc.id} className="p-4 group hover:border-[var(--accent)] transition-all cursor-pointer" onClick={() => router.push(`/documents/${doc.id}`)}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xl">📄</span>
                    <span className="text-sm font-semibold text-[var(--fg-primary)] truncate">
                      {doc.original_filename || doc.filename}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant="default">{doc.document_type}</Badge>
                    <Button variant="ghost" size="sm" className="text-xs">Open</Button>
                  </div>
                </Card>
              )) : (
                <EmptyState
                  title="No resources found"
                  description={`No resources found for this category in this course.`}
                  className="col-span-full py-12"
                />
              )}
            </div>
          )}

          {activeTab === 'revision_sheet' && (
            <div className="flex flex-col gap-6 max-w-4xl mx-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[var(--fg-primary)]">Revision Sheets</h2>
                  <p className="text-xs text-[var(--fg-secondary)]">
                    Generate high-yield revision sheets from your uploaded course notes.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleGenerateRevisionSheet}
                  disabled={isGeneratingSheet || documents.length === 0}
                >
                  {isGeneratingSheet ? "Generating..." : "+ Generate Revision Sheet"}
                </Button>
              </div>

              {sheetError && (
                <Card className="p-4 border-red-500/40 bg-red-500/10 text-red-400 text-xs">
                  {sheetError}
                </Card>
              )}

              {revisionSheets.length === 0 ? (
                <EmptyState
                  title="No revision sheets yet"
                  description={
                    documents.length === 0
                      ? "Upload course notes first, then generate a revision sheet."
                      : "Click '+ Generate Revision Sheet' to create one from your course notes."
                  }
                  className="py-12"
                />
              ) : (
                <div className="flex flex-col gap-4">
                  {revisionSheets.map((sheet) => (
                    <Card key={sheet.id} className="p-6 flex flex-col gap-3">
                      <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                        <div>
                          <h3 className="font-bold text-sm text-[var(--fg-primary)]">{sheet.title}</h3>
                          <span className="text-[11px] text-[var(--fg-secondary)]">
                            {new Date(sheet.created_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigator.clipboard.writeText(sheet.content)}
                          >
                            Copy
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteRevisionSheet(sheet.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-xs text-[var(--fg-primary)] leading-relaxed">
                        {sheet.content}
                      </pre>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Settings Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Course Settings"
        >
          <form onSubmit={(e) => handleSave(e)} className="flex flex-col gap-4">
            <Input
              label="Course Name"
              value={editForm.name}
              onChange={e => setEditForm({...editForm, name: e.target.value})}
            />
            <Input
              label="Course Code"
              value={editForm.code}
              onChange={e => setEditForm({...editForm, code: e.target.value})}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[var(--fg-secondary)]">Description</label>
              <textarea
                value={editForm.description}
                onChange={e => setEditForm({...editForm, description: e.target.value})}
                className="p-3 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--fg-primary)] text-sm outline-none focus:border-[var(--accent)] transition-all min-h-[80px] resize-none"
              />
            </div>

            <div className="pt-4 border-t border-[var(--border)] mt-2 flex justify-between items-center">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-red-500 uppercase tracking-wider">Danger Zone</span>
                <span className="text-xs text-[var(--fg-secondary)]">Permanently remove this course workspace.</span>
              </div>
              <Button
                variant="danger"
                size="sm"
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setShowDeleteConfirm(true);
                }}
              >
                Delete Course
              </Button>
            </div>

            <div className="flex gap-3 mt-4">
              <Button variant="ghost" className="flex-1" type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" className="flex-1" type="submit">
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          title="Delete Course Workspace"
        >
          <p className="text-sm text-[var(--fg-secondary)] mb-6">
            Are you sure you want to delete <strong className="text-[var(--fg-primary)]">{course.name}</strong>? All associated files and data will remain in your library, but this course workspace will be permanently removed.
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" className="flex-1" onClick={handleDeleteCourse} isLoading={isDeleting}>
              Confirm Delete
            </Button>
          </div>
        </Modal>

        <input id="course-upload" type="file" className="hidden" onChange={handleFileUpload} />
      </div>
    </div>
  );
}
