# Document Workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the "Analysis Hub" Document Workspace for viewing, managing, and chatting with specific academic documents.

**Architecture:** A client-side routed page (`/documents/[id]`) that fetches document data and manages state for a central viewer, a tabbed bottom panel, a sliding AI chat drawer, and a metadata edit modal.

**Tech Stack:** Next.js, React, `documentsApi` (frontend lib), CSS-in-JS (style objects for incremental build).

**Spec:** `docs/superpowers/specs/2026-09-08-document-workspace-design.md`

## Global Constraints
- **Primary Blue:** `#2170e4`
- **Canvas Background:** `#f0f2f5`
- **Corporate Navy:** `#1a1f2e`
- **Border Color:** `#e2e8f0`
- **Font:** `sans-serif`

---

### Task 1: Route and Base Shell
**Files:**
- Modify: `frontend/src/app/documents/[id]/page.tsx`

**Interfaces:**
- Consumes: `documentsApi.get(id)`
- Produces: Basic page structure with loading/error states.

- [ ] **Step 1: Implement basic route structure**
  Create the page component that captures the `id` parameter and renders a simple "Loading..." text.
- [ ] **Step 2: Implement 404 "Document Not Found" state**
  If `documentsApi.get(id)` fails, render a centered error message with a "Return to Library" button.
- [ ] **Step 3: Implement basic shell layout**
  Add the base container with `backgroundColor: "#f0f2f5"` and `minHeight: "100vh"`.
- [ ] **Step 4: Verify 404 and Loading states**
  Navigate to `/documents/invalid-id` to see 404.
- [ ] **Step 5: Commit**

### Task 2: The Utility Bar (Top)
**Files:**
- Modify: `frontend/src/app/documents/[id]/page.tsx`

**Interfaces:**
- Consumes: `document.filename`
- Produces: UI triggers for `isModalOpen` and `isDrawerOpen`.

- [ ] **Step 1: Implement Utility Bar layout**
  Add a fixed top bar with white background and `#e2e8f0` bottom border.
- [ ] **Step 2: Add Document Title and Back Button**
  Render the filename and a "Back" link to `/documents`.
- [ ] **Step 3: Add Action Buttons**
  Add "Properties" (ghost style) and "Chat with Document" (Blue `#2170e4`) buttons.
- [ ] **Step 4: Verify visual layout**
  Confirm Top Bar is correctly positioned and styled.
- [ ] **Step 5: Commit**

### Task 3: The Document Viewer (Center)
**Files:**
- Modify: `frontend/src/app/documents/[id]/page.tsx`

**Interfaces:**
- Produces: Visual "Paper" surface for document content.

- [ ] **Step 1: Implement Viewer Container**
  Create a centered `div` with `max-width: 900px` and a white "paper" surface.
- [ ] **Step 2: Add "Paper" styling**
  Apply shadow `0 10px 25px rgba(0,0,0,0.05)` and rounded corners.
- [ ] **Step 3: Implement Placeholder Content**
  Render a "PDF Viewer Placeholder" text to simulate document content.
- [ ] **Step 4: Verify centering and depth**
  Confirm the "paper" effect is visible against the grey background.
- [ ] **Step 5: Commit**

### Task 4: Hybrid Bottom Panel (Tabs)
**Files:**
- Modify: `frontend/src/app/documents/[id]/page.tsx`

**Interfaces:**
- Consumes: `document.metadata`
- Produces: Tab switching logic.

- [ ] **Step 1: Implement Tab Navigation**
  Add a tab bar below the viewer with "Quick Summary" and "Academic Metadata".
- [ ] **Step 2: Implement Summary Tab**
  Render a placeholder AI summary (3 sentences).
- [ ] **Step 3: Implement Metadata Tab**
  Render a read-only grid with Subject, Semester, Type, and Date.
- [ ] **Step 4: Verify tab switching**
  Ensure clicking tabs toggles the content correctly.
- [ ] **Step 5: Commit**

### Task 5: The AI Chat Drawer (Right-Slide)
**Files:**
- Modify: `frontend/src/app/documents/[id]/page.tsx`

**Interfaces:**
- Consumes: `document.id`, `document.filename`
- Produces: A sliding chat interface.

- [ ] **Step 1: Implement Drawer Container**
  Add a `div` with `position: fixed`, `right: 0`, and `transition: transform 0.3s ease-out`.
- [ ] **Step 2: Implement Drawer Header & Context Badge**
  Add a close button and a badge: `Context: [Filename]`.
- [ ] **Step 3: Implement Basic Chat UI**
  Add a scrollable message area and a sticky input box at the bottom.
- [ ] **Step 4: Connect "Chat with Document" button**
  Ensure clicking the Top Bar button sets `isDrawerOpen = true`.
- [ ] **Step 5: Verify sliding animation**
  Confirm the drawer slides in smoothly from the right.
- [ ] **Step 6: Commit**

### Task 6: Metadata Edit Modal
**Files:**
- Modify: `frontend/src/app/documents/[id]/page.tsx`

**Interfaces:**
- Consumes: `document.metadata`
- Produces: Call to `documentsApi.update(id, payload)`.

- [ ] **Step 1: Implement Modal Shell**
  Add a centered popup with backdrop-blur and a white background.
- [ ] **Step 2: Implement Edit Form**
  Add input fields for Subject, Semester, and Document Type.
- [ ] **Step 3: Implement Save Logic**
  Connect the "Save" button to `documentsApi.update` with a loading spinner.
- [ ] **Step 4: Implement Success Toast**
  Show a "Changes saved" notification after a successful update.
- [ ] **Step 5: Verify Modal lifecycle**
  Confirm "Properties" button opens modal $\rightarrow$ save $\rightarrow$ modal closes.
- [ ] **Step 6: Commit**
