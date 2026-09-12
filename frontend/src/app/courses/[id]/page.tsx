"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { coursesApi } from "@/lib/api/courses";
import { documentsApi } from "@/lib/api/documents";
import { chatApi } from "@/lib/api/chat";
import { useTheme } from "@/lib/context/ThemeContext";

export default function CourseWorkspace() {
  const { id } = useParams();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [course, setCourse] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [messages, setMessages] = useState([]);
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
      await documentsApi.upload(file, {
        course_id: id as string,
      });
      // Refresh the document list by calling the API again
      const updatedDocs = await documentsApi.list({ course_id: id as string });
      setDocuments(updatedDocs);
      alert("Resource uploaded successfully!");
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.detail || err.message || "Failed to upload resource.";
      alert(`Upload Error: ${errorMessage}`);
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
      // Refresh course data
      const updated = await coursesApi.get(id as string);
      setCourse(updated);
      setIsModalOpen(false);
      alert("Course updated!");
    } catch (e) {
      console.error(e);
      alert("Failed to update course");
    }
  };

  if (!course) return <div style={{ background: "var(--bg-canvas)", height: "100vh" }}>Loading Course...</div>;

  return (
    <>
      <div style={{
        height: "60px",
        backgroundColor: "var(--bg-surface)",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        position: "fixed",
        top: 0,
        width: "100%",
        zIndex: 10,
        boxSizing: "border-box"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <a href="/courses" style={{ color: "var(--fg-secondary)", textDecoration: "none", fontSize: "14px" }}>Courses</a>
          <span style={{ color: "var(--fg-muted)" }}>→</span>
          <h1 style={{ fontSize: "18px", fontWeight: "bold", margin: 0, color: "var(--fg-primary)" }}>{course.name}</h1>
          <span style={{ padding: "2px 8px", backgroundColor: "var(--bg-surface-alt)", borderRadius: "4px", fontSize: "12px", color: "var(--fg-secondary)", fontWeight: "600" }}>
            {course.code}
          </span>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <button
            onClick={toggleTheme}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border: "1px solid var(--border)",
              backgroundColor: "var(--bg-surface)",
              color: "var(--fg-primary)",
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
          <button
            onClick={() => document.getElementById('course-upload')?.click()}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              backgroundColor: "var(--accent)",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600"
            }}
          >
            + Upload Resource
          </button>
          <button
            onClick={() => {
              setEditForm({ name: course.name, code: course.code, description: course.description || "" });
              setIsModalOpen(true);
            }}
            style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", color: "var(--fg-primary)", cursor: "pointer", fontSize: "14px" }}
          >
            Course Settings
          </button>
        </div>

      </div>
      <div style={{ display: "flex", height: "100vh", width: "100vw", backgroundColor: "var(--bg-canvas)", fontFamily: "sans-serif", marginTop: "60px" }}>
        <div style={{
          width: "20%",
          backgroundColor: "var(--bg-surface-alt)",
          color: "var(--fg-primary)",
          padding: "20px 0",
          display: "flex",
          flexDirection: "column",
          gap: "4px"
        }}>
          {categories.map(cat => (
            <div
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              style={{
                padding: "12px 24px",
                fontSize: "14px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                backgroundColor: activeCategory === cat.id ? "rgba(37, 112, 228, 0.2)" : "transparent",
                color: activeCategory === cat.id ? "var(--fg-primary)" : "var(--fg-secondary)",
                borderLeft: activeCategory === cat.id ? "4px solid var(--accent)" : "4px solid transparent",
                transition: "all 0.2s"
              }}
            >
              <span style={{ fontSize: "16px" }}>{cat.icon}</span> {cat.label}
            </div>
          ))}
        </div>
        <div style={{
          width: "55%",
          padding: "30px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "20px",
          overflowY: "auto",
          opacity: isTransitioning ? 0.5 : 1,
          transition: "opacity 200ms ease-in-out"
        }}>
          {filteredDocuments.length > 0 ? filteredDocuments.map(doc => (
            <div key={doc.id} style={{
              backgroundColor: "var(--bg-surface)",
              padding: "16px",
              borderRadius: "12px",
              boxShadow: "0 2px 8px var(--shadow)",
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}>
              <div style={{ fontSize: "24px" }}>📄</div>
              <div style={{ fontWeight: "bold", fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--fg-primary)" }}>
                {doc.original_filename || doc.filename}
              </div>
              <span style={{ fontSize: "11px", color: "var(--fg-secondary)", backgroundColor: "var(--bg-surface-alt)", padding: "2px 6px", borderRadius: "4px", width: "fit-content" }}>
                {doc.document_type}
              </span>
              <button
                onClick={() => router.push(`/documents/${doc.id}`)}
                style={{ backgroundColor: "var(--accent)", color: "white", border: "none", padding: "8px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}
              >
                Open
              </button>
              <button
                onClick={() => {
                  setFocusedDocument({ id: doc.id, name: doc.original_filename || doc.filename });
                  setContextNotification(`Focused on: ${doc.original_filename || doc.filename}`);
                }}
                style={{ backgroundColor: "var(--bg-surface-alt)", color: "var(--fg-primary)", border: "1px solid var(--border)", padding: "8px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}
              >
                Focus on this File
              </button>
            </div>
          )) : (
            <div style={{ gridColumn: "1/-1", textAlign: "center", color: "var(--fg-muted)", padding: "40px" }}>
              No resources found in this category.
            </div>
          )}
        </div>
        <div style={{
          width: "25%",
          backgroundColor: "var(--bg-surface)",
          borderLeft: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          height: "100%"
        }}>
          <div style={{ padding: "20px", borderBottom: "1px solid var(--border)", fontWeight: "bold", color: "var(--fg-primary)", position: "relative" }}>
            Course AI
            <div style={{ fontSize: "11px", color: "#22c55e", fontWeight: "normal" }}>● Connected to {course.name} Knowledge Base</div>
            {focusedDocument && (
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "11px",
                color: "var(--accent)",
                fontWeight: "600",
                marginTop: "4px"
              }}>
                <span>🎯 Focused on: {focusedDocument.name}</span>
                <button
                  onClick={() => setFocusedDocument(null)}
                  style={{
                    backgroundColor: "transparent",
                    border: "none",
                    color: "var(--fg-muted)",
                    cursor: "pointer",
                    fontSize: "10px",
                    padding: "0 4px"
                  }}
                >
                  ✕
                </button>
              </div>
            )}
            {contextNotification && (
              <div style={{
                position: "absolute",
                bottom: "-12px",
                left: "20px",
                right: "20px",
                backgroundColor: "var(--accent)",
                color: "white",
                fontSize: "10px",
                padding: "2px 8px",
                borderRadius: "4px",
                textAlign: "center",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
              }}>
                {contextNotification}
              </div>
            )}
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                backgroundColor: m.role === "user" ? "var(--accent)" : "var(--bg-surface-alt)",
                color: m.role === "user" ? "white" : "var(--fg-primary)",
                padding: "8px 12px",
                borderRadius: "12px",
                fontSize: "13px",
                maxWidth: "80%"
              }}>
                {m.content}
              </div>
            ))}
          </div>
          <div style={{ padding: "20px", borderTop: "1px solid var(--border)", display: "flex", gap: "8px" }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask about the course..."
              style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", color: "var(--fg-primary)" }}
            />
            <button onClick={handleSend} style={{ backgroundColor: "var(--accent)", color: "white", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer" }}>
              Send
            </button>
          </div>
        </div>
      </div>
      {isModalOpen && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex",
          alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)"
        }}>
          <div style={{ backgroundColor: "var(--bg-surface)", padding: "30px", borderRadius: "16px", width: "400px", display: "flex", flexDirection: "column", gap: "16px", color: "var(--fg-primary)" }}>
            <h2 style={{ margin: 0 }}>Course Settings</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "var(--fg-secondary)" }}>Course Name</label>
              <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} style={{ padding: "8px", borderRadius: "4px", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", color: "var(--fg-primary)" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "var(--fg-secondary)" }}>Course Code</label>
              <input value={editForm.code} onChange={e => setEditForm({...editForm, code: e.target.value})} style={{ padding: "8px", borderRadius: "4px", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", color: "var(--fg-primary)" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <label style={{ fontSize: "12px", fontWeight: "600", color: "var(--fg-secondary)" }}>Description</label>
              <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} style={{ padding: "8px", borderRadius: "4px", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", color: "var(--fg-primary)", height: "80px" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "10px" }}>
              <button onClick={() => setIsModalOpen(false)} style={{ padding: "8px 16px", cursor: "pointer", backgroundColor: "transparent", color: "var(--fg-primary)", border: "none" }}>Cancel</button>
              <button onClick={handleSave} style={{ padding: "8px 16px", backgroundColor: "var(--accent)", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
      <input
        id="course-upload"
        type="file"
        style={{ display: "none" }}
        onChange={handleFileUpload}
      />
    </>
  );
}
