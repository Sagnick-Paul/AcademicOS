# Course Workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the "Integrated Console" Course Workspace for managing course resources and interacting with a course-wide AI assistant.

**Architecture:** A three-column layout consisting of a Category Navigation column, a Resource Grid, and a Course AI Intelligence panel. It uses client-side filtering for resources and course-level RAG for the AI.

**Tech Stack:** Next.js, React, `coursesApi`, `documentsApi`, `chatApi`.

**Spec:** `docs/superpowers/specs/2026-09-10-course-workspace-design.md`

## Global Constraints
- Palette: Primary Blue `#2170e4`, Sidebar Navy `#1a1f2e`, Canvas `#f0f2f5`.
- Routing: Root at `/courses/[id]`.
- Filtering: Local state-based category filtering for resources.
- AI Grounding: All chat requests in this workspace must be scoped to the `course_id`.

---

### Task 1: Route and Base Shell

**Files:**
- Create: `frontend/src/app/courses/[id]/page.tsx`

**Interfaces:**
- Consumes: `coursesApi.get(id)`
- Produces: Base layout structure for the workspace.

- [ ] **Step 1: Create the page file with a basic shell**

```tsx
"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { coursesApi } from "@/lib/api/courses";

export default function CourseWorkspace() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);

  useEffect(() => {
    coursesApi.get(id as string).then(setCourse).catch(console.error);
  }, [id]);

  if (!course) return <div style={{ background: "#f0f2f5", height: "100vh" }}>Loading Course...</div>;

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", backgroundColor: "#f0f2f5", fontFamily: "sans-serif" }}>
      <div style={{ width: "20%", backgroundColor: "#1a1f2e", color: "white" }}>Navigation</div>
      <div style={{ width: "55%", padding: "20px" }}>Resources</div>
      <div style={{ width: "25%", backgroundColor: "white", borderLeft: "1px solid #ddd" }}>AI Assistant</div>
    </div>
  );
}
```

- [ ] **Step 2: Verify basic layout in browser**

Navigate to `/courses/[valid-id]`. Expected: Three columns with basic text.

- [ ] **Step 3: Commit**
```bash
git add frontend/src/app/courses/[id]/page.tsx
git commit -m "feat: add course workspace base shell"
```

### Task 2: The Utility Header

**Files:**
- Modify: `frontend/src/app/courses/[id]/page.tsx`

**Interfaces:**
- Consumes: `course` object from state.
- Produces: Top-level navigation and course identity.

- [ ] **Step 1: Implement the fixed top bar**

```tsx
{/* Inside return, above the 3-column div */}
<div style={{ 
  height: "60px", 
  backgroundColor: "white", 
  borderBottom: "1px solid #e2e8f0", 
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
    <a href="/courses" style={{ color: "#666", textDecoration: "none", fontSize: "14px" }}>Courses</a>
    <span style={{ color: "#ddd" }}>→</span>
    <h1 style={{ fontSize: "18px", fontWeight: "bold", margin: 0 }}>{course.name}</h1>
    <span style={{ padding: "2px 8px", backgroundColor: "#f1f5f9", borderRadius: "4px", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>
      {course.code}
    </span>
  </div>
  <button style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #ddd", backgroundColor: "white", cursor: "pointer", fontSize: "14px" }}>
    Course Settings
  </button>
</div>
```

- [ ] **Step 2: Adjust main content margin to account for fixed header**
Add `marginTop: "60px"` to the main 3-column container.

- [ ] **Step 3: Verify header in browser**
Expected: Correct course name, code, and breadcrumbs at the top.

- [ ] **Step 4: Commit**
```bash
git add frontend/src/app/courses/[id]/page.tsx
git commit -m "feat: add course workspace utility header"
```

### Task 3: Category Navigation (Left Column)

**Files:**
- Modify: `frontend/src/app/courses/[id]/page.tsx`

**Interfaces:**
- Produces: `activeCategory` state.

- [ ] **Step 1: Define category list and active state**

```tsx
const categories = [
  { id: 'all', label: 'All Resources', icon: '📚' },
  { id: 'lecture_notes', label: 'Lecture Notes', icon: '📝' },
  { id: 'textbook', label: 'Textbooks', icon: '🎓' },
  { id: 'assignment', label: 'Assignments', icon: '✍️' },
  { id: 'previous_year_question', label: 'PYQs', icon: '⏳' },
  { id: 'reference', label: 'Research Papers', icon: '🔍' },
];
const [activeCategory, setActiveCategory] = useState('all');
```

- [ ] **Step 2: Implement the Navigation Column UI**

```tsx
<div style={{ 
  width: "20%", 
  backgroundColor: "#252b3a", // Slightly lighter navy
  color: "white", 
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
        backgroundColor: activeCategory === cat.id ? "rgba(33, 112, 228, 0.2)" : "transparent",
        color: activeCategory === cat.id ? "#fff" : "#94a3b8",
        borderLeft: activeCategory === cat.id ? "4px solid #2170e4" : "4px solid transparent",
        transition: "all 0.2s"
      }}
    >
      <span>{cat.icon}</span> {cat.label}
    </div>
  ))}
</div>
```

- [ ] **Step 3: Verify navigation in browser**
Expected: Category list with active states and transitions.

- [ ] **Step 4: Commit**
```bash
git add frontend/src/app/courses/[id]/page.tsx
git commit -m "feat: add course workspace category navigation"
```

### Task 4: Resource Grid (Center Column)

**Files:**
- Modify: `frontend/src/app/courses/[id]/page.tsx`

**Interfaces:**
- Consumes: `activeCategory` state.
- Produces: Filtered list of documents.

- [ ] **Step 1: Fetch and filter documents**

```tsx
const [documents, setDocuments] = useState([]);
useEffect(() => {
  documentsApi.list({ course_id: id as string }).then(setDocuments).catch(console.error);
}, [id]);

const filteredDocuments = activeCategory === 'all' 
  ? documents 
  : documents.filter(doc => doc.document_type === activeCategory);
```

- [ ] **Step 2: Implement the Resource Grid UI**

```tsx
<div style={{ 
  width: "55%", 
  padding: "30px", 
  display: "grid", 
  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", 
  gap: "20px",
  overflowY: "auto"
}}>
  {filteredDocuments.length > 0 ? filteredDocuments.map(doc => (
    <div key={doc.id} style={{ 
      backgroundColor: "white", 
      padding: "16px", 
      borderRadius: "12px", 
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      display: "flex",
      flexDirection: "column",
      gap: "12px"
    }}>
      <div style={{ fontSize: "24px" }}>📄</div>
      <div style={{ fontWeight: "bold", fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {doc.original_filename || doc.filename}
      </div>
      <span style={{ fontSize: "11px", color: "#666", backgroundColor: "#f1f5f9", padding: "2px 6px", borderRadius: "4px", width: "fit-content" }}>
        {doc.document_type}
      </span>
      <button 
        onClick={() => router.push(\`/documents/\${doc.id}\`)}
        style={{ backgroundColor: "#2170e4", color: "white", border: "none", padding: "8px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}
      >
        Open
      </button>
    </div>
  )) : (
    <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#94a3b8", padding: "40px" }}>
      No resources found in this category.
    </div>
  )}
</div>
```

- [ ] **Step 3: Verify filtering in browser**
Expected: Grid updates instantly when clicking categories; documents belong to the course.

- [ ] **Step 4: Commit**
```bash
git add frontend/src/app/courses/[id]/page.tsx
git commit -m "feat: add course workspace resource grid with filtering"
```

### Task 5: Course Intelligence Panel (Right Column)

**Files:**
- Modify: `frontend/src/app/courses/[id]/page.tsx`

**Interfaces:**
- Consumes: `course_id`.
- Produces: Course-wide AI chat interaction.

- [ ] **Step 1: Implement Chat State and UI**

```tsx
const [messages, setMessages] = useState([]);
const [input, setInput] = useState("");

const handleSend = async () => {
  if (!input.trim()) return;
  const userMsg = { role: "user", content: input };
  setMessages(prev => [...prev, userMsg]);
  setInput("");
  
  try {
    const response = await chatApi.sendMessage({ 
      message: input, 
      course_id: id as string 
    });
    setMessages(prev => [...prev, { role: "assistant", content: response.content }]);
  } catch (e) {
    setMessages(prev => [...prev, { role: "assistant", content: "Error connecting to course AI." }]);
  }
};

// UI Part
<div style={{ 
  width: "25%", 
  backgroundColor: "white", 
  borderLeft: "1px solid #e2e8f0", 
  display: "flex", 
  flexDirection: "column",
  height: "100%"
}}>
  <div style={{ padding: "20px", borderBottom: "1px solid #e2e8f0", fontWeight: "bold" }}>
    Course AI
    <div style={{ fontSize: "11px", color: "#22c55e", fontWeight: "normal" }}>● Connected to {course.name} Knowledge Base</div>
  </div>
  <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
    {messages.map((m, i) => (
      <div key={i} style={{ 
        alignSelf: m.role === "user" ? "flex-end" : "flex-start",
        backgroundColor: m.role === "user" ? "#2170e4" : "#f1f5f9",
        color: m.role === "user" ? "white" : "#1a1a1a",
        padding: "8px 12px",
        borderRadius: "12px",
        fontSize: "13px",
        maxWidth: "80%"
      }}>
        {m.content}
      </div>
    ))}
  </div>
  <div style={{ padding: "20px", borderTop: "1px solid #e2e8f0", display: "flex", gap: "8px" }}>
    <input 
      value={input} 
      onChange={e => setInput(e.target.value)}
      onKeyDown={e => e.key === 'Enter' && handleSend()}
      placeholder="Ask about the course..." 
      style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #ddd" }} 
    />
    <button onClick={handleSend} style={{ backgroundColor: "#2170e4", color: "white", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer" }}>
      Send
    </button>
  </div>
</div>
```

- [ ] **Step 2: Verify Course-Wide Chat in browser**
Expected: AI answers based on the course context.

- [ ] **Step 3: Commit**
```bash
git add frontend/src/app/courses/[id]/page.tsx
git commit -m "feat: add course workspace intelligence panel"
```

### Task 6: Course Settings Modal

**Files:**
- Modify: `frontend/src/app/courses/[id]/page.tsx`

**Interfaces:**
- Consumes: `course` object.
- Produces: Updated course metadata via `coursesApi.update`.

- [ ] **Step 1: Implement the Modal UI and state**

```tsx
const [isModalOpen, setIsModalOpen] = useState(false);
const [editForm, setEditForm] = useState({ name: "", code: "", description: "" });

const handleSave = async () => {
  try {
    await coursesApi.update(id as string, editForm);
    // Refresh course data
    const updated = await coursesApi.get(id as string);
    setCourse(updated);
    setIsModalOpen(false);
    alert("Course updated!");
  } catch (e) {
    alert("Failed to update course");
  }
};

// Render modal if isModalOpen
{isModalOpen && (
  <div style={{ 
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0, 
    backgroundColor: "rgba(0,0,0,0.5)", display: "flex", 
    alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)" 
  }}>
    <div style={{ backgroundColor: "white", padding: "30px", borderRadius: "16px", width: "400px", display: "flex", flexDirection: "column", gap: "16px" }}>
      <h2 style={{ margin: 0 }}>Course Settings</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <label style={{ fontSize: "12px", fontWeight: "600" }}>Course Name</label>
        <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ddd" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <label style={{ fontSize: "12px", fontWeight: "600" }}>Course Code</label>
        <input value={editForm.code} onChange={e => setEditForm({...editForm, code: e.target.value})} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ddd" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <label style={{ fontSize: "12px", fontWeight: "600" }}>Description</label>
        <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ddd", height: "80px" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "10px" }}>
        <button onClick={() => setIsModalOpen(false)} style={{ padding: "8px 16px", cursor: "pointer" }}>Cancel</button>
        <button onClick={handleSave} style={{ padding: "8px 16px", backgroundColor: "#2170e4", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>Save Changes</button>
      </div>
    </div>
  </div>
)}
```

- [ ] **Step 2: Connect "Course Settings" button to modal**
Add `onClick={() => { setEditForm({ name: course.name, code: course.code, description: course.description }); setIsModalOpen(true); }}` to the header button.

- [ ] **Step 3: Verify update flow in browser**
Expected: Modal opens, updates the course in the backend, and reflects the new name in the header.

- [ ] **Step 4: Commit**
```bash
git add frontend/src/app/courses/[id]/page.tsx
git commit -m "feat: add course workspace settings modal"
```
