"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { coursesApi } from "@/lib/api/courses";
import { documentsApi } from "@/lib/api/documents";
import { chatApi } from "@/lib/api/chat";
import { useTheme } from "@/lib/context/ThemeContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

export default function CourseWorkspace() {
  const { id } = useParams();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [course, setCourse] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('resources');
  const [activeCategory, setActiveCategory] = useState('all');
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", code: "", description: "" });
  const [contextNotification, setContextNotification] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [focusedDocument, setFocusedDocument] = useState<{ id: string, name: string } | null>(null);

  const categories = [
    { id: 'all', label: 'All Resources', icon: '📚' },
    { id: 'lecture_notes', label: 'Lecture Notes', icon: '📝' },
    { id: 'textbook', label: 'Textbooks', icon: '🎓' },
    { id: 'assignment', label: 'Assignments', icon: '✍️' },
    { id: 'previous_year_question', label: 'PYQs', icon: '⏳' },
    { id: 'reference', label: 'Research Papers', icon: '🔍' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'knowledge', label: 'Knowledge', icon: '🕸️' },
    { id: 'resources', label: 'Resources', icon: '📂' },
    { id: 'exam', label: 'Exam Prep', icon: '🎯' },
  ];

  useEffect(() => {
    coursesApi.get(id as string).then(setCourse).catch(console.error);
  }, [id]);

  useEffect(() => {
    documentsApi.list({ course_id: id as string }).then(setDocuments).catch(console.error);
  }, [id]);

  useEffect(() => {
    if (activeCategory === 'all') return;
    const categoryLabel = categories.find(c => c.id === activeCategory)?.label || activeCategory;
    setContextNotification(`AI context shifted to ${categoryLabel}`);
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setContextNotification(null);
      setIsTransitioning(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [activeCategory]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const filteredDocuments = activeCategory === 'all'
    ? documents
    : documents.filter(doc => doc.document_type === activeCategory);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput("");
    try {
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const session = await chatApi.createSession({
          title: `Course AI: ${course.name}`,
          course_id: id as string
        });
        currentSessionId = session.id;
        setSessionId(session.id);
      }
      const response = await chatApi.sendMessage(currentSessionId, {
        query: currentInput,
        document_id: focusedDocument?.id,
        document_type: activeCategory !== 'all' ? activeCategory : undefined
      });
      setMessages(prev => [...prev, { role: "assistant", content: response.assistant_message.content }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: "assistant", content: "Error connecting to course AI." }]);
    }
  };

  const handleSave = async () => {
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

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] font-sans overflow-hidden">
      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* COURSE HEADER */}
        <header className="bg-[var(--bg-surface)] border-b border-[var(--border)] px-8 py-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[var(--accent)] rounded-xl flex items-center justify-center text-2xl text-white shadow-lg">
              📚
            </div>
            <div>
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
              setEditForm({ name: course.name, code: course.code, description: course.description || "" });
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
              {/* Intelligence Section */}
              <section>
                <SectionHeader title="AcademicOS Intelligence" />
                <Card className="mt-4 p-6 border-l-4 border-l-[var(--accent)] bg-[var(--bg-surface-elevated)]">
                  <div className="flex items-start gap-4">
                    <div className="text-2xl">✨</div>
                    <div>
                      <h4 className="font-semibold text-[var(--fg-primary)] mb-2">Course Insights</h4>
                      <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
                        Your academic insights will appear here as AcademicOS learns from your course materials,
                        chat sessions, and study patterns. Once analyzed, you'll see weak areas, frequently
                        appearing PYQ topics, and recommended focus points here.
                      </p>
                    </div>
                  </div>
                </Card>
              </section>

              <div className="grid grid-cols-2 gap-8">
                <section>
                  <SectionHeader title="Course Overview" />
                  <Card className="mt-4 p-6">
                    <div className="flex flex-col gap-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[var(--fg-secondary)]">Course Description</span>
                        <span className="text-xs font-medium text-[var(--fg-muted)]">Read More</span>
                      </div>
                      <p className="text-sm text-[var(--fg-primary)] leading-relaxed">
                        {course.description || "No description provided for this course."}
                      </p>
                    </div>
                  </Card>
                </section>
                <section>
                  <SectionHeader title="Quick Stats" />
                  <Card className="mt-4 p-6 grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border)] text-center">
                      <div className="text-xl font-bold text-[var(--fg-primary)]">{documents.length}</div>
                      <div className="text-[11px] text-[var(--fg-secondary)] uppercase font-semibold">Resources</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border)] text-center">
                      <div className="text-xl font-bold text-[var(--fg-primary)]">0%</div>
                      <div className="text-[11px] text-[var(--fg-secondary)] uppercase font-semibold">Mastery</div>
                    </div>
                  </Card>
                </section>
              </div>
            </div>
          )}

          {activeTab === 'knowledge' && (
            <div className="flex items-center justify-center h-full">
              <EmptyState
                icon="🕸️"
                title="Knowledge Graph"
                description="The visual knowledge map for this course will appear here once sufficient documents are analyzed."
                className="py-20"
              />
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="flex gap-8">
              {/* Category Sidebar */}
              <div className="w-48 shrink-0 flex flex-col gap-1">
                {categories.map(cat => (
                  <div
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`
                      px-3 py-2 rounded-md text-sm cursor-pointer transition-all
                      ${activeCategory === cat.id
                        ? "bg-[var(--accent)]/10 text-[var(--accent)] font-semibold"
                        : "text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-alt)]"}
                    `}
                  >
                    <span className="mr-2">{cat.icon}</span> {cat.label}
                  </div>
                ))}
              </div>
              {/* Resource Grid */}
              <div className={`flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity duration-200 ${isTransitioning ? 'opacity-50' : 'opacity-100'}`}>
                {filteredDocuments.length > 0 ? filteredDocuments.map(doc => (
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
                    description={`No ${activeCategory === 'all' ? 'resources' : categories.find(c => c.id === activeCategory)?.label.toLowerCase()} found in this course.`}
                    className="col-span-full py-12"
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'exam' && (
            <div className="flex items-center justify-center h-full">
              <EmptyState
                icon="🎯"
                title="Exam Preparation"
                description="PYQs and mock tests will be surfaced here as you upload exam materials."
                className="py-20"
              />
            </div>
          )}
        </div>
      </div>

      {/* AI TUTOR SIDE PANEL */}
      <div className="w-80 bg-[var(--bg-surface)] border-l border-[var(--border)] flex flex-col shrink-0">
        <div className="p-4 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🤖</span>
            <span className="font-bold text-sm text-[var(--fg-primary)]">Course AI</span>
          </div>
          <div className="text-[10px] text-green-500 font-bold uppercase">Online</div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">🎓</div>
              <p className="text-xs text-[var(--fg-secondary)]">
                Ask me anything about <span className="text-[var(--fg-primary)] font-medium">{course.name}</span>.
              </p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
              <div className={`
                p-3 rounded-2xl text-xs max-w-[90%] leading-relaxed shadow-sm
                ${m.role === "user"
                  ? "bg-[var(--accent)] text-white rounded-tr-none"
                  : "bg-[var(--bg-surface-alt)] text-[var(--fg-primary)] rounded-tl-none border border-[var(--border)]"}
              `}>
                {m.content}
              </div>
            </div>
          ))}
          {contextNotification && (
            <div className="text-center py-1 px-2 bg-[var(--accent)]/10 text-[var(--accent)] text-[10px] font-bold rounded-full border border-[var(--accent)]/20">
              {contextNotification}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-surface-elevated)]">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask about this course..."
              className="flex-1 px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-canvas)] text-[var(--fg-primary)] text-xs outline-none focus:border-[var(--accent)] transition-all"
            />
            <Button variant="primary" size="sm" onClick={handleSend} className="px-3">
              Send
            </Button>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Course Settings"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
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
          <div className="flex gap-3 mt-2">
            <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" className="flex-1" onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <input id="course-upload" type="file" className="hidden" onChange={handleFileUpload} />
    </div>
  );
}
