# AcademicOS UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transition AcademicOS from "Technical-Dark" to a "Modern-Corporate" aesthetic with dual-mode support.

**Architecture:** Atomic redesign approach. We establish global tokens, build primitive components, define core layouts, migrate screens, and finally implement specialized modules.

**Tech Stack:** Next.js, CSS Modules, Hanken Grotesk, Source Serif 4.

**Spec:** `docs/superpowers/specs/2026-08-23-ui-redesign-design.md`

## Global Constraints
- Dual-mode support: Must function in both Light and Dark modes using CSS variables.
- Content width: Max-width 1200px for central reading areas.
- Sidebar: Fixed width of 280px.
- Typography: Hanken Grotesk for UI, Source Serif 4 for reading/AI responses.
- Radius: Buttons/Inputs 4px (`rounded-sm`), Containers 8px (`rounded-lg`), Chat Bubbles 12px (`rounded-xl`).

---

## Phase 1: Foundation (Tokens & Globals)

### Task 1: Global Color Token Overhaul
**Files:**
- Modify: `frontend/src/app/globals.css`
- Test: Manual check of browser inspector for variable values.

**Interfaces:**
- Produces: A set of CSS variables (`--surface`, `--primary`, etc.) used by all subsequent tasks.

- [ ] **Step 1: Define Light Mode tokens in `:root`**
  Replace existing color variables with the a palette from `design.md` (e.g., `--bg-canvas: #fbf8fa; --primary: #091426;`).
- [ ] **Step 2: Define Dark Mode tokens in `@media (prefers-color-scheme: dark)` or a `.dark` class**
  Implement the deep slate palette (e.g., `--bg-canvas: #0f172a; --primary: #1e293b;`).
- [ ] **Step 3: Implement tiered surface variables**
  Add `--surface-container-lowest`, `--surface-container-low`, etc., to support tonal layering.
- [ ] **Step 4: Verify colors in browser**
  Check that switching system theme toggles between the scholar-white and deep-slate palettes.
- [ ] **Step 5: Update progress tracker**
  Mark "Global Color Tokens" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "style: implement dual-mode global color tokens"`

### Task 2: Typography System Integration
**Files:**
- Modify: `frontend/src/app/layout.tsx`
- Modify: `frontend/src/app/globals.css`

**Interfaces:**
- Produces: CSS variables `--font-ui` (Hanken Grotesk) and `--font-reading` (Source Serif 4).

- [ ] **Step 1: Import Hanken Grotesk and Source Serif 4**
  Use `next/font/google` in `layout.tsx` to load both fonts.
- [ ] **Step 2: Map fonts to CSS variables**
  Inject the font families into `:root` as `--font-ui` and `--font-reading`.
- [ ] **Step 3: Update base body font**
  Set `body { font-family: var(--font-ui); }` in `globals.css`.
- [ ] **Step 4: Verify font rendering**
  Ensure that UI elements use the sans-serif font and designate a test area for the serif font.
- [ ] **Step 5: Update progress tracker**
  Mark "Typography System" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "style: integrate dual-font strategy"`

### Task 3: Layout Constraints & Spacing Scale
**Files:**
- Modify: `frontend/src/app/globals.css`

**Interfaces:**
- Produces: Spacing variables (`--space-sm`, `--space-md`, `--space-lg`) and layout constants.

- [ ] **Step 1: Implement spacing scale**
  Add `--space-sm: 8px; --space-md: 16px; --space-lg: 32px;` to `globals.css`.
- [ ] **Step 2: Define content width variable**
  Add `--max-content-width: 1200px;` and `--sidebar-width: 280px;`.
- [ ] **Step 3: Verify variables in inspector**
- [ ] **Step 4: Update progress tracker**
  Mark "Layout Constraints" and "Global Spacing Scale" as complete in `docs/redesign-progress.md`.
- [ ] **Step 5: Commit**
  `git commit -m "style: define layout constraints and spacing scale"`

---

## Phase 2: Primitive Components

### Task 4: Redesign Button Component
**Files:**
- Modify: `frontend/src/components/ui/Button.tsx`
- Modify: `frontend/src/components/ui/Button.module.css`

**Interfaces:**
- Produces: `Button` component with variants `primary`, `secondary`, and `aiAction`.

- [ ] **Step 1: Update CSS for Primary variant**
  Set background to `var(--intelligence-blue)`, text to white, and radius to `4px`.
- [ ] **Step 2: Update CSS for Secondary variant**
  Implement ghost style with `var(--academic-indigo)` borders.
- [ ] **Step 3: Implement AI Action variant**
  Add `aiAction` prop. Apply primary styles + 15% brightness boost + "sparkle" icon prefix.
- [ ] **Step 4: Update JSX to support variants**
  Ensure `Button.tsx` correctly applies the corresponding CSS class.
- [ ] **Step 5: Verify in browser**
  Render all three variants and check against `design.md`.
- [ ] **Step 6: Update progress tracker**
  Mark "Buttons" as complete in `docs/redesign-progress.md`.
- [ ] **Step 7: Commit**
  `git commit -m "feat(ui): redesign buttons with AI Action variant"`

### Task 5: Create Input Component
**Files:**
- Create: `frontend/src/components/ui/Input.tsx`
- Create: `frontend/src/components/ui/Input.module.css`

**Interfaces:**
- Produces: `Input` component with a professional, minimalist style.

- [ ] **Step 1: Implement base input styles**
  1px border using `var(--outline)`, `rounded-sm` (4px).
- [ ] **Step 2: Implement focus state**
  On `:focus`, transition border to `var(--intelligence-blue)` and add a 2px outer glow (10% opacity).
- [ ] **Step 3: Implement the React component**
  Create a wrapper around the HTML `input` element.
- [ ] **Step 4: Verify interaction**
  Ensure the focus glow is visible and the radius is exactly 4px.
- [ ] **Step 5: Update progress tracker**
  Mark "Input Fields" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "feat(ui): add minimalist input component"`

### Task 6: Create Research Card Component
**Files:**
- Create: `frontend/src/components/ui/Card.tsx`
- Create: `frontend/src/components/ui/Card.module.css`

**Interfaces:**
- Produces: `Card` component implementing "Tonal Layering."

- [ ] **Step 1: Implement card container styles**
  Background: `var(--surface-container-lowest)`, Border: 1px `var(--outline-variant)`, Radius: `rounded-lg` (8px).
- [ ] **Step 2: Implement header and body typography**
  Header: `title-md` (Hanken Grotesk), Body: `body-ui` (Hanken Grotesk).
- [ ] **Step 3: Implement focus/hover state**
  Border transitions to `var(--intelligence-blue)` on hover.
- [ ] **Step 4: Implement the React component**
  Create `Card` with `{ children, title }` props.
- [ ] **Step 5: Verify visual depth**
  Ensure the card looks elevated against the `surface` background.
- [ ] **Step 6: Update progress tracker**
  Mark "Research Cards" as complete in `docs/redesign-progress.md`.
- [ ] **Step 7: Commit**
  `git commit -m "feat(ui): add research card with tonal layering"`

---

## Phase 3: Core Layouts

### Task 7: AppShell Redesign
**Files:**
- Modify: `frontend/src/components/layout/AppShell.tsx`
- Modify: `frontend/src/components/layout/AppShell.module.css`

**Interfaces:**
- Produces: The primary application frame with the 1200px content cap.

- [ ] **Step 1: Implement tiered canvas background**
  Set `.shell` background to `var(--surface)`.
- [ ] **Step 2: Apply content max-width**
  Wrap the main content area in a container with `max-width: var(--max-content-width)` and `margin: 0 auto`.
- [ ] **Step 3: Update layout structure**
  Ensure the sidebar is pinned and the main area expands to fill the remaining space.
- [ ] **Step 4: Verify responsiveness**
  Check that the layout remains centered and stable on ultra-wide screens.
- [ ] **Step 5: Update progress tracker**
  Mark "AppShell" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "style: redesign AppShell with fixed content width"`

### Task 8: Sidebar Redesign
**Files:**
- Modify: `frontend/src/components/layout/Sidebar.tsx`
- Modify: `frontend/src/components/layout/Sidebar.module.css`

**Interfaces:**
- Produces: An authoritative, branded navigation anchor.

- [ ] **Step 1: Apply Academic Indigo branding**
  Set background to `var(--academic-indigo)` and text to high-contrast off-white.
- [ ] **Step 2: Update navigation hierarchy**
  Apply `label-caps` typography to section headers.
- [ ] **Step 3: Implement active state styles**
  Set active link background to a subtle tint and add a `var(--intelligence-blue)` left-border accent.
- [ ] **Step 4: Enforce sidebar width**
  Set width to exactly `var(--sidebar-width)` (280px).
- [ ] **Step 5: Verify contrast and legibility**
- [ ] **Step 6: Update progress tracker**
  Mark "Sidebar" as complete in `docs/redesign-progress.md`.
- [ ] **Step 7: Commit**
  `git commit -m "style: redesign sidebar with Academic Indigo branding"`

### Task 9: TopBar Redesign
**Files:**
- Modify: `frontend/src/components/layout/TopBar.tsx`
- Modify: `frontend/src/components/layout/TopBar.module.css`

**Interfaces:**
- Produces: A minimalist utility layer for mobile and desktop.

- [ ] **Step 1: Implement minimalist styling**
  Set background to `var(--surface)` with a 1px `var(--outline)` bottom border.
- [ ] **Step 2: Update mobile hamburger menu**
  Apply `rounded-sm` (4px) to the menu button and use the new token colors.
- [ ] **Step 3: Refine layout alignment**
  Ensure the Logo and utility icons are perfectly aligned with the grid.
- [ ] **Step 4: Verify on mobile devices**
- [ ] **Step 5: Update progress tracker**
  Mark "TopBar" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "style: redesign TopBar for minimalism"`

### Task 10: PageContainer Redesign
**Files:**
- Modify: `frontend/src/components/layout/PageContainer.tsx`
- Modify: `frontend/src/components/layout/PageContainer.module.css`

**Interfaces:**
- Produces: A consistent wrapper that enforces the fixed grid on all pages.

- [ ] **Step 1: Apply the 12-column grid logic**
  Implement the grid layout with `var(--gutter)` (24px) and `var(--margin-desktop)` (32px).
- [ ] **Step 2: Enforce content centering**
  Ensure all children are centered within the 1200px max-width.
- [ ] **Step 3: Verify across different page types**
- [ ] **Step 4: Update progress tracker**
  Mark "PageContainer" as complete in `docs/redesign-progress.md`.
- [ ] **Step 5: Commit**
  `git commit -m "style: implement fixed grid in PageContainer"`

---

## Phase 4: Screen Migrations

### Task 11: Authentication Screens (Login & Register)
**Files:**
- Modify: `frontend/src/app/(auth)/login/page.tsx`
- Modify: `frontend/src/app/(auth)/register/page.tsx`
- Modify: `frontend/src/app/(auth)/login/LoginForm.tsx`
- Modify: `frontend/src/app/(auth)/register/RegisterForm.tsx`

**Interfaces:**
- Consumes: `Input`, `Button` components.

- [ ] **Step 1: Implement Split-Screen layout**
  Create a 50/50 split with a visual/quote section (left) and the form section (right).
- [ ] **Step 2: Apply Source Serif 4 to visual section**
  Set the academic quote/branding to the serif font.
- [ ] **Step 3: Migrate forms to new primitives**
  Replace standard inputs/buttons with the redesigned `Input` and `Button` components.
- [ ] **Step 4: Apply a Scholar-White surface to the form**
- [ ] **Step 5: Verify across light/dark modes**
- [ ] **Step 6: Update progress tracker**
  Mark "Authentication" as complete in `docs/redesign-progress.md`.
- [ ] **Step 7: Commit**
  `git commit -m "feat(ui): redesign auth screens with split-layout"`

### Task 12: Dashboard Redesign
**Files:**
- Modify: `frontend/src/app/(app)/dashboard/Dashboard.tsx`
- Modify: `frontend/src/app/(app)/dashboard/dashboard.module.css`

**Interfaces:**
- Consumes: `Card`, `Button` components.

- [ ] **Step 1: Redesign Header**
  Set greeting to `display-lg` (Hanken Grotesk) and subtitle to `body-ui`.
- [ ] **Step 2: Implement Stat Grid using Research Cards**
  Replace existing stat panels with `Card` components. Apply `label-caps` to labels and `title-md` to values.
- [ ] **Step 3: Redesign Quick Actions**
  Convert action links into "Action Cards" with a subtle hover-lift effect and `intelligence-blue` icons.
- [ ] **Step 4: Apply Generous Whitespace**
  Use `var(--space-lg)` to separate the header, stats, and activity sections.
- [ ] **Step 5: Verify visual hierarchy**
- [ ] **Step 6: Update progress tracker**
  Mark "Dashboard" as complete in `docs/redesign-progress.md`.
- [ ] **Step 7: Commit**
  `git commit -m "feat(ui): redesign dashboard as Command Center"`

### Task 13: Document Management Redesign
**Files:**
- Modify: `frontend/src/app/(app)/documents/page.tsx`
- Modify: `frontend/src/app/(app)/documents/DocumentUpload.tsx`

**Interfaces:**
- Consumes: `Card`, `Chip`, `Button` components.

- [ ] **Step 1: Implement Resource Grid**
  Replace the list view with a grid of `Card` components.
- [ ] **Step 2: Add Summary Chips**
  Display AI-generated tags using the new blue chip style.
- [ ] **Step 3: Redesign Upload Zone**
  Implement a dashed border `outline-variant` zone that pulses `intelligence-blue` on hover.
- [ ] **Step 4: Verify document interaction**
- [ ] **Step 5: Update progress tracker**
  Mark "Document Management" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "feat(ui): redesign document library with Resource Grid"`

### Task 14: Chat Interface Redesign
**Files:**
- Modify: `frontend/src/app/(app)/chat/components/AssistantMessage.tsx`
- Modify: `frontend/src/app/(app)/chat/components/UserMessage.tsx`
- Modify: `frontend/src/app/(app)/chat/components/MessageList.module.css`
- Modify: `frontend/src/app/(app)/chat/components/MessageComposer.module.css`

**Interfaces:**
- Consumes: `Input`, `Button`, `Chip` components.

- [ ] **Step 1: Implement rounded-xl chat bubbles**
  Apply `border-radius: 12px` to all message bubbles.
- [ ] **Step 2: Apply Source Serif 4 to Assistant responses**
  Set the font of the assistant's text to the serif font for a "scholarly" feel.
- [ ] **Step 3: Redesign Message Composer**
  Use the new `Input` component and `intelligence-blue` primary button.
- [ ] **Step 4: Implement Citation Chips**
  Convert citations into interactive blue chips that trigger the Source Drawer.
- [ ] **Step 5: Verify dialogue flow**
- [ ] **Step 6: Update progress tracker**
  Mark "Chat Interface" as complete in `docs/redesign-progress.md`.
- [ ] **Step 7: Commit**
  `git commit -m "feat(ui): redesign chat with scholarly typography and bubbles"`

---

## Phase 5: Specialized Modules

### Task 15: Annotation Toolbar Implementation
**Files:**
- Create: `frontend/src/components/modules/AnnotationToolbar.tsx`
- Create: `frontend/src/components/modules/AnnotationToolbar.module.css`

**Interfaces:**
- Produces: A floating, high-contrast utility bar.

- [ ] **Step 1: Implement inverted color scheme**
  Set background to `var(--academic-indigo)` and text to white.
- [ ] **Step 2: Implement absolute positioning logic**
  Ensure the bar appears centered above the highlighted text selection.
- [ ] **Step 3: Add minimalist control icons**
  Include "Summarize", "Note", and "Ask" icons with a 2px stroke.
- [ ] **Step 4: Verify visibility over document text**
- [ ] **Step 5: Update progress tracker**
  Mark "Annotation Toolbar" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "feat(ui): add high-contrast annotation toolbar"`

### Task 16: Source Drawer Implementation
**Files:**
- Create: `frontend/src/components/modules/SourceDrawer.tsx`
- Create: `frontend/src/components/modules/SourceDrawer.module.css`

**Interfaces:**
- Produces: A split-pane PDF viewer.

- [ ] **Step 1: Implement slide-out panel layout**
  Set width to 40% of the viewport and use a 1px vertical divider.
- [ ] **Step 2: Implement adjustable width logic**
  Allow the user to drag the divider to resize the panel.
- [ ] **Step 3: Integrate auto-scroll to citation**
  Ensure that triggering a chip in chat scrolls the PDF to the correct offset.
- [ ] **Step 4: Verify pane transition**
- [ ] **Step 5: Update progress tracker**
  Mark "Source Drawer" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "feat(ui): add adjustable source drawer split-view"`

### Task 17: AI Feedback & Polish
**Files:**
- Modify: `frontend/src/components/primitives/LoadingState.tsx`
- Modify: `frontend/src/app/globals.css`

**Interfaces:**
- Produces: High-fidelity generation states and final polish.

- [ ] **Step 1: Implement Shimmer Skeletons**
  Replace the generic loading spinner with a shimmer effect on structural placeholders.
- [ ] **Step 2: Apply desaturated semantic colors**
  Update success/error colors to the professional, low-vibrancy versions from `design.md`.
- [ ] **Step 3: Final radius and spacing audit**
  Ensure all `rounded-sm` (4px) and `rounded-lg` (8px) are strictly applied.
- [ ] **Step 4: Verify final polish across light/dark modes**
- [ ] **Step 5: Update progress tracker**
  Mark "AI Feedback Polish" as complete in `docs/redesign-progress.md`.
- [ ] **Step 6: Commit**
  `git commit -m "style: add shimmer skeletons and final UI polish"`
