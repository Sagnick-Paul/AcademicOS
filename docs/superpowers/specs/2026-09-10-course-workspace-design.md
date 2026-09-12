# Design Spec: Course Workspace (Integrated Console)
Date: 2026-09-10
Phase: 6F (Course Workspace and Resource Integration)
Status: Proposed

## 1. Overview
The Course Workspace transforms the basic course view into a high-density "Integrated Console." It provides a centralized environment where students can manage course-specific resources and interact with a course-aware AI assistant simultaneously.

## 2. Architectural Design

### 2.1 Data Orchestration
- **Resource Hub:** 
    - Initial fetch of course metadata via `coursesApi.get(id)`.
    - Initial fetch of all course documents via `documentsApi.list({ course_id: id })`.
    - Local state management for category filtering to ensure sub-millisecond response times when switching between resource types.
- **Intelligence Layer:** 
    - Implements **Course-Wide RAG**. The AI chat is grounded in all documents associated with the `course_id`.
    - Supports "Focus Mode": The ability to restrict the AI's retrieval to a single specific document within the course.

### 2.2 Routing & State
- **Path:** `/courses/[id]`
- **Core States:**
    - `activeCategory`: Tracks the currently selected resource type (e.g., 'PYQ', 'Lecture Notes').
    - `filteredDocuments`: The derived list of resources based on the `activeCategory`.
    - `aiContext`: Tracks whether the AI is in "Course-Wide" or "Focused" mode.

## 3. UI Layout (The "Face")

The interface is a three-column layout designed for maximum information density and efficiency.

### 3.1 The Utility Header (Top)
- **Breadcrumbs:** `Courses` $\rightarrow$ `[Course Name]`.
- **Course Badge:** Displays the course code (e.g., "CS101") in a subtle grey badge.
- **Actions:** "Course Settings" button (Ghost style) for updating course metadata.

### 3.2 The Navigation Column (Left - 20%)
- **Visuals:** Corporate Navy background (slightly lighter than the main sidebar).
- **Categories:** Professional list with icons:
    - 📚 All Resources (Default)
    - 📝 Lecture Notes
    - 🎓 Textbooks
    - ✍️ Assignments
    - ⏳ PYQs (Past Year Questions)
    - 🔍 Research Papers
- **Interaction:** Active category highlighted with a blue glow and left-border indicator.

### 3.3 The Resource Grid (Center - 55%)
- **Layout:** Responsive grid of lean course cards.
- **Card Elements:** File icon, Filename (Bold), Type Badge, and a primary "Open" button.
- **Empty State:** Professional illustration and text when a category contains no files.

### 3.4 The Intelligence Panel (Right - 25%)
- **Visuals:** White panel with a soft border to distinguish it from the resource area.
- **Header:** "Course AI" with a "Connected to [Course Name] Knowledge Base" status indicator.
- **Chat Interface:** 
    - Asymmetric bubbles (User: Blue/Right, AI: Grey/Left).
    - Sticky input box for course-wide queries.
    - "Focused" badge when a specific document is selected.

## 4. Interaction & "Feel"

### 4.1 Fluidity
- **Category Transitions:** Subtle fade-in/out animation (200ms) when switching resource categories.
- **AI Sync:** Visual notification when the category changes, informing the user that the AI context has shifted.

### 4.2 AI Focus Mode
- **Trigger:** "Focus on this File" button on resource cards.
- **Behavior:** Updates the AI's retrieval filter to a single `document_id`. The AI panel visually indicates this focus.

### 4.3 Quality Assurance
- **Empty State Test:** Verify UI behavior for courses with zero documents.
- **Isolation Test:** Ensure no data leakage between different course workspaces.
- **Stress Test:** Verify performance with 20+ documents in a single course.
- **Navigation Loop:** Validate the flow between `Courses` $\rightarrow$ `Course Workspace` $\rightarrow$ `Document Workspace`.
