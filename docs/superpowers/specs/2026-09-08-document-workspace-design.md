# Design Spec: Document Workspace (Analysis Hub)
Date: 2026-09-08
Phase: 6E (Document Detail & Interaction)
Status: Proposed

## 1. Overview
The Document Workspace transforms a static document detail page into an interactive "Analysis Hub." Instead of a simple properties page, it provides a centered reading environment integrated with AI-powered analysis tools and academic metadata management.

## 2. Architectural Design

### 2.1 Routing & State
- **Route:** `/documents/[id]`
- **Core Logic:** Client-side fetching of document details via `documentsApi.get(id)`.
- **State Variables:**
  - `document`: The fetched `Document` object.
  - `isDrawerOpen`: Boolean controlling the AI Chat sliding panel.
  - `isModalOpen`: Boolean controlling the Metadata edit modal.
  - `activeTab`: Enum (`'summary' | 'metadata'`) for the hybrid bottom panel.
  - `isLoading`: Loading state for initial fetch and update operations.

### 2.2 Component Hierarchy
- `DocumentWorkspacePage` (Main Container)
  - `UtilityBar` (Top Navigation & Actions)
  - `DocumentViewer` (Centered content area)
  - `HybridBottomPanel` (Tabbed summary/metadata)
  - `AIChatDrawer` (Right-sliding AI interface)
  - `MetadataModal` (Popup for properties editing)

## 3. UI/UX Specifications

### 3.1 The Utility Bar (Top)
- **Style:** Fixed height, white background, thin bottom border (`#e2e8f0`).
- **Elements:**
  - Left: Back arrow + Document Filename (Bold, 18px).
  - Right:
    - `Properties` Button: Ghost style, triggers `isModalOpen = true`.
    - `Chat with Document` Button: Primary Blue (`#2170e4`), triggers `isDrawerOpen = true`.

### 3.2 The Document Viewer (Center)
- **Layout:** Centered container with `max-width: 900px`.
- **Visuals:** Soft grey background (`#f0f2f5`) with a white "Paper" surface (shadow: `0 10px 25px rgba(0,0,0,0.05)`).
- **Content:** PDF/Text viewer. (Initial version: High-fidelity placeholder rendering).

### 3.3 The Hybrid Bottom Panel
- **Layout:** Tabbed interface sitting below the viewer.
- **Tab 1 (Summary):** AI-generated 3-sentence summary of the document.
- **Tab 2 (Metadata):** Read-only grid showing:
  - Subject | Semester | Document Type | Upload Date.

### 3.4 The AI Chat Drawer (Right-Slide)
- **Animation:** `transform: translateX(0)` from `translateX(100%)` over 300ms.
- **Width:** 35% of viewport.
- **Context:** Explicit badge: `Context: [Filename]`.
- **Interaction:** Restricted retrieval; the AI only references the current `document_id`.

### 3.5 The Metadata Modal
- **Style:** Centered popup with backdrop-blur.
- **Inputs:** Editable fields for `subject`, `semester`, and `document_type`.
- **Action:** `documentsApi.update(id, payload)` with a loading spinner on the save button.

## 4. Interaction & "Feel"
- **Drawer Transition:** Ease-out curve for the slide-in.
- **Focus Shift:** Subtle background dimming of the viewer when the drawer is open.
- **Success Feedback:** Toast notification "Changes saved" after metadata update.

## 5. Testing & Validation
- **404 Validation:** Ensure an invalid UUID results in a professional "Document Not Found" screen.
- **Context Leak Check:** Verify the Chat API call includes the specific `documentId` and doesn't leak other user documents.
- **Responsiveness:** Ensure the hybrid panel doesn't overlap the viewer on smaller viewports.
