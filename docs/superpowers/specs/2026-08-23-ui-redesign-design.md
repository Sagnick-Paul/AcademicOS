# Design Spec: AcademicOS UI Redesign

**Date:** 2026-08-23
**Status:** Finalized
**Path:** `docs/superpowers/specs/2026-08-23-ui-redesign-design.md`

## 1. Executive Summary
The AcademicOS UI Redesign transforms the application from a "Technical-Dark" utility into a "Modern-Corporate" academic workspace. The redesign focuses on "scholarly precision," leveraging a tiered surface system, a dual-font strategy, and a structured fixed grid to reduce cognitive friction and empower high-performance research.

## 2. Foundation & Tokens

### 2.1 Color System
The system implements a dual-mode (Light/Dark) palette based on the `design.md` specification.

| Role | Light Mode | Dark Mode | Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas (L0)** | #fbf8fa | #0f172a | Base background |
| **Surface (L1)** | #ffffff | #1e293b | Cards, Sidebars, Panels |
| **Accent (Action)**| #2170e4 (Intel-Blue)| #60a5fa (High-Vib Blue) | AI Actions, Primary Buttons |
| **Structural** | #1e293b (Acad-Indigo)| #1e293b | Sidebar, Primary Headings |
| **Reading** | #1b1b1d | #e2e8f0 | Primary Body Text |

### 2.2 Typography Strategy
A dual-font system is used to distinguish between "Management" and "Research."

- **Hanken Grotesk (UI):**
  - Roles: Navigation, UI Controls, Metadata, Headers.
  - Attributes: Modern, sharp legibility, professional.
- **Source Serif 4 (Research):**
  - Roles: Long-form reading, AI Assistant responses, Document composition.
  - Attributes: Traditional academic typesetting, high reading retention.

### 2.3 Layout & Spacing
- **Grid:** 12-column grid (Desktop), 8-column (Tablet), 4-column (Mobile).
- **Max-Width:** Central content is capped at `1200px` to prevent eye strain.
- **Sizing:** Fixed sidebar width of `280px`.
- **Spacing Scale:** 4px-base (`stack-sm: 8px`, `stack-md: 16px`, `stack-lg: 32px`).

## 3. Component Architecture

### 3.1 The "Research Unit" (Card)
- **Visuals:** `rounded-lg` (8px), 1px `outline-variant` border.
- **Depth:** Tonal layering over shadows. Border transitions to `intelligence-blue` on focus.
- **Hierarchy:** `title-md` header $\rightarrow$ `body-ui` body.

### 3.2 Button System
- **Primary:** Filled `intelligence-blue`, white text.
- **Secondary:** Ghost/Outlined, brand text colors.
- **AI Action:** Primary style + "sparkle" icon + 15% brightness boost.

### 3.3 AI-Specific Components
- **Chat Bubbles:** `rounded-xl` (12px) to distinguish conversational content.
- **Interactive Chips:** Blue-tinted tags for citations and AI-suggested categories.

## 4. Screen-Specific Implementations

### 4.1 Authentication
- **Layout:** Split-screen (Visual/Quote on left $\rightarrow$ Clean form on right).
- **Focus:** Minimalist inputs with 2px outer glow on focus.

### 4.2 Dashboard
- **Experience:** "Command Center" layout.
- **Components:** `display-lg` greeting $\rightarrow$ Grid of Research Unit stat cards $\rightarrow$ "Action Cards" for core workflows.

### 4.3 Document Management
- **Experience:** "Digital Library."
- **Components:** Resource Grid (Cards) with summary chips.
- **Interaction:** Dashed-border upload zone with `intelligence-blue` pulse on hover.

### 4.4 Chat Interface
- **Layout:** 280px `ChatSidebar` $\rightarrow$ Wide central canvas.
- **Typography:** Assistant responses use **Source Serif 4**.
- **Interactivity:** Citation chips trigger the Source Drawer.

## 5. Specialized Modules

### 5.1 Annotation Toolbar
- **Context:** Floating bar appearing over highlighted text.
- **Style:** Inverted color scheme (Indigo background) for maximum contrast.

### 5.2 Source Drawer
- **Layout:** 40% width slide-out panel.
- **Function:** PDF split-view with adjustable width and auto-scroll to citation.

## 6. Interaction & Polish
- **Transitions:** `transition-base` (200ms) ease-out for all state changes.
- **AI Feedback:** "Shimmer" skeletons for generation states instead of generic spinners.
- **Precision:** Strict adherence to `rounded-sm` (4px) for inputs and `rounded-lg` (8px) for containers.
