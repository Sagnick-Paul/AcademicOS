---
name: AcademicOS Interface System
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45474c'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#545f73'
  primary: '#091426'
  on-primary: '#ffffff'
  primary-container: '#1e293b'
  on-primary-container: '#8590a6'
  inverse-primary: '#bcc7de'
  secondary: '#0058be'
  on-secondary: '#ffffff'
  secondary-container: '#2170e4'
  on-secondary-container: '#fefcff'
  tertiary: '#111516'
  on-tertiary: '#ffffff'
  tertiary-container: '#26292b'
  on-tertiary-container: '#8d9092'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e3fb'
  primary-fixed-dim: '#bcc7de'
  on-primary-fixed: '#111c2d'
  on-primary-fixed-variant: '#3c475a'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-md:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-reading:
    fontFamily: Source Serif 4
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 28px
  body-ui:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  container-padding: 32px
  gutter: 24px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

The design system is built for high-performance cognition. It prioritizes a **Modern-Corporate** aesthetic with a heavy lean toward **Minimalism** to ensure the user's research remains the focal point. The interface is characterized by "scholarly precision"—everything is intentional, aligned, and calibrated to reduce cognitive friction.

The emotional response should be one of "calm focus" and "intellectual empowerment." By utilizing wide margins, limited color pops, and a structured grid, the design system transforms a potentially overwhelming AI workspace into a structured digital atelier.

## Colors

The palette is anchored by **academic-indigo** for structural elements (sidebars, primary headings) to provide a sense of authority and stability. The primary surface is **scholar-white**, paired with **research-gray** for subtle container nesting and background differentiation.

**Intelligence-blue** serves as the primary action color. It is used sparingly for AI-generated highlights, active states, and primary call-to-action buttons. This high-vibrancy blue acts as a functional signifier for "augmented intelligence" features, distinguishing them from standard static content. Success, warning, and error states should utilize desaturated versions of green, amber, and red to maintain the sophisticated, low-distraction atmosphere.

## Typography

This design system utilizes a dual-font strategy. **Hanken Grotesk** is the functional engine, used for all UI elements, navigation, and metadata due to its sharp legibility and modern proportions. **Source Serif 4** is reserved exclusively for "Long-form Reading" and "Document Composition" roles, providing a comfortable, academic experience that mimics traditional typesetting.

To maintain hierarchy, use `label-caps` for table headers and small metadata categories. Ensure that `body-reading` always has a maximum character-per-line count of 65-75 to optimize for reading retention during intense study sessions.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy for the main content area (1200px max-width) to prevent eye strain on ultra-wide monitors. Sidebars (Library and AI Assistant) are pinned to the edges with a width of 280px.

- **Desktop:** 12-column grid, 24px gutters, 32px margins.
- **Tablet:** 8-column grid, 16px gutters, 24px margins.
- **Mobile:** 4-column grid, 16px gutters, 16px margins.

Use "Generous Whitespace" (stack-lg) between distinct logical sections (e.g., separating the Abstract from the Body) and "Tight Grouping" (stack-sm) for metadata and labels.

## Elevation & Depth

Elevation is conveyed through **Tonal Layering** rather than aggressive shadows. 
- **Level 0 (Canvas):** `research-gray` background.
- **Level 1 (Cards/Sidebar):** `scholar-white` with a 1px `border-slate-200`.
- **Level 2 (Dropdowns/Modals):** `scholar-white` with an ultra-diffused 15% opacity `academic-indigo` shadow (0px 4px 20px).

Avoid heavy blurs or glassmorphism to keep the interface feeling "grounded" and "reliable." Interaction depth should be indicated by shifting the border color from light gray to `intelligence-blue` on focus.

## Shapes

The shape language is **Soft**. Standard components like buttons and input fields use a 0.25rem radius. This provides a clean, professional look that isn't as cold as sharp corners, but retains a serious "tool-like" quality compared to fully rounded UI.

- **Buttons/Inputs:** `rounded-base` (4px)
- **Cards/Modules:** `rounded-lg` (8px)
- **AI Chat Bubbles:** `rounded-xl` (12px) to denote a different, more conversational content type.

## Components

**Buttons:**
- **Primary:** Filled `intelligence-blue` with white text. No gradient.
- **Secondary:** Ghost style with `academic-indigo` borders and text.
- **AI Action:** `intelligence-blue` background with a subtle "sparkle" icon prefix.

**Input Fields:**
Minimalist design with 1px borders. On focus, the border transitions to `intelligence-blue` and a 2px outer glow is applied with 10% opacity.

**Chips:**
Used for "Citations" and "Tags." Use a desaturated blue background for AI-suggested tags and `research-gray` for user-defined tags.

**Cards (The "Research Unit"):**
Cards should be white with a 1px border. The header should use `title-md` and the body text should use a slightly smaller `body-ui` size for density.

**Additional Components:**
- **Annotation Toolbar:** A floating, compact bar that appears over highlighted text, utilizing `academic-indigo` background for high contrast against the document.
- **Source Drawer:** A slide-out panel for viewing PDFs alongside the AI chat, utilizing a split-pane layout with adjustable widths.



---
name: AcademicOS Interface System
colors:
  surface: '#fbf8fa'
  surface-dim: '#dcd9db'
  surface-bright: '#fbf8fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f4'
  surface-container: '#f0edef'
  surface-container-high: '#eae7e9'
  surface-container-highest: '#e4e2e3'
  on-surface: '#1b1b1d'
  on-surface-variant: '#45474c'
  inverse-surface: '#303032'
  inverse-on-surface: '#f3f0f2'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#545f73'
  primary: '#091426'
  on-primary: '#ffffff'
  primary-container: '#1e293b'
  on-primary-container: '#8590a6'
  inverse-primary: '#bcc7de'
  secondary: '#0058bf'
  on-secondary: '#ffffff'
  secondary-container: '#2170e4'
  on-secondary-container: '#fefcff'
  tertiary: '#0b1426'
  on-tertiary: '#ffffff'
  tertiary-container: '#20283c'
  on-tertiary-container: '#888fa7'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e3fb'
  primary-fixed-dim: '#bcc7de'
  on-primary-fixed: '#111c2d'
  on-primary-fixed-variant: '#3c475a'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#aec6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004396'
  tertiary-fixed: '#dae2fd'
  tertiary-fixed-dim: '#bec6e0'
  on-tertiary-fixed: '#131b2e'
  on-tertiary-fixed-variant: '#3f465c'
  background: '#fbf8fa'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e3'
  academic-indigo: '#1e293b'
  intelligence-blue: '#2170e4'
  research-slate: '#475569'
typography:
  display-lg:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-md:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-reading:
    fontFamily: Source Serif 4
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 28px
  body-ui:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
  gutter: 24px
  margin-desktop: 32px
  sidebar-width: 280px
  max-content-width: 1200px
---

## Brand & Style
The design system is engineered for high-performance cognition and scholarly precision. It adopts a **Modern-Corporate** aesthetic fused with **Minimalism**, ensuring that complex research remains the focal point. The interface avoids visual noise, favoring intentional alignment and structured grids to reduce cognitive friction.

The emotional response is one of **intellectual empowerment** and **calm focus**. By utilizing wide margins, limited accent pops, and a dual-font strategy, the system transforms an AI-heavy workspace into a structured digital atelier that feels both authoritative and approachable across light and dark environments.

## Colors
The palette is anchored by **Academic Indigo** (#1e293b), providing structural stability and authority. 

### Light Mode
Uses **Scholar White** as the primary surface and **Research Gray** for background differentiation. Action states utilize **Intelligence Blue** to signify AI-augmented features. Semantic colors (success, error, etc.) are slightly desaturated to maintain a professional atmosphere.

### Dark Mode
Transitions to a deep **Slate/Navy** palette. Surfaces use tiered layers of #0f172a and #1e293b. Typography shifts to off-whites and light grays for high legibility. Brand colors are adjusted to higher-vibrancy tints (Secondary: #60a5fa) to ensure they "pop" effectively against dark backgrounds without causing eye strain. Semantic states use brighter, accessible tokens to maintain status visibility.

## Typography
This design system utilizes a dual-font strategy to balance utility and readability.

- **Hanken Grotesk:** The functional engine. Used for navigation, UI controls, and metadata. It provides sharp legibility and a modern feel.
- **Source Serif 4:** Reserved for "Long-form Reading" and "Document Composition." It mimics traditional academic typesetting to enhance concentration.

**Guidelines:**
- Use `label-caps` for table headers and metadata categories.
- Ensure `body-reading` containers maintain a maximum width (approx. 65-75 characters per line) to optimize retention.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy for the central reading area to prevent eye strain on ultra-wide displays. Peripheral tools are pinned to the edges for quick access.

- **Desktop:** 12-column grid, 24px gutters, 32px margins. Max-width content of 1200px.
- **Tablet:** 8-column grid, 16px gutters, 24px margins.
- **Mobile:** 4-column grid, 16px gutters, 16px margins.

Use **Generous Whitespace** (`stack-lg`) to separate distinct logical sections (e.g., Abstract from Body) and **Tight Grouping** (`stack-sm`) for related metadata and control clusters.

## Elevation & Depth
Hierarchy is established through **Tonal Layering** and structural outlines.

### Light Mode
- **Level 0 (Canvas):** Light blue-tinted background.
- **Level 1 (Cards/Sidebar):** White surface with a 1px soft border.
- **Level 2 (Modals/Popovers):** White surface with an ultra-diffused 15% opacity Indigo shadow.

### Dark Mode
- **Level 0 (Canvas):** Deepest slate (#0f172a).
- **Level 1 (Cards/Sidebar):** Slightly lighter slate (#1e293b) with a 1px border at 10% white opacity.
- **Level 2 (Modals/Popovers):** Higher-contrast slate with a subtle "rim light" (top border) instead of shadows to denote elevation without visual mud.

Interaction depth is signaled by shifting borders from neutral to **Intelligence Blue** on focus.

## Shapes
The shape language is **Soft**, striking a balance between "tool-like" precision and approachable design.

- **Buttons & Inputs:** 4px (`rounded-sm`) for a crisp, professional appearance.
- **Cards & Containers:** 8px (`rounded-lg`) to soften the larger structural blocks.
- **AI Chat Components:** 12px (`rounded-xl`) specifically for AI dialogues to distinguish conversational content from static research data.

## Components

**Buttons**
- **Primary:** Filled `intelligence-blue` with white text. High contrast is mandatory.
- **Secondary:** Ghost/Outlined style using brand text colors and 1px borders.
- **AI Action:** Primary style with a 15% brightness boost or a "sparkle" icon prefix.

**Input Fields**
Minimalist 1px borders. On focus, transition border color to `intelligence-blue` and apply a 2px outer glow (10% opacity) in the accent color.

**Chips**
- **Citations/AI Tags:** Light blue background (Light Mode) or Navy background (Dark Mode).
- **User Tags:** Neutral gray backgrounds with high-contrast text.

**Research Cards**
White/Deep-Slate background depending on theme. Headers must use `title-md`. The body should use a slightly denser `body-ui` to allow for more information per view.

**Specialized Modules**
- **Annotation Toolbar:** A floating, high-contrast bar (inverted color scheme) that appears over highlighted text.
- **Source Drawer:** A split-pane slide-out panel with adjustable widths, using a 1px vertical divider to separate PDF views from the main workspace.