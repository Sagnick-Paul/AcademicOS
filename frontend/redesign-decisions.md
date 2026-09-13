# AcademicOS Redesign Decision Log

This document records architectural decisions, plan changes, and design iterations during the frontend redesign.

## Decision Log

### 2026-09-13: Design System Foundations
- **Decision**: Moved from a generic "Dark/Light" inversion to a specific palette.
- **Reasoning**: To achieve a "Premium/Academic" feel, the dark mode needs specific depth (surface vs elevated surface) rather than just a dark grey.
- **Change**: Introduced `--bg-surface-elevated` for modals and high-priority cards.
- **Typography**: Selected **Inter** as the primary UI font for its clean, modern appearance.

### 2026-09-13: UI Primitives Strategy
- **Decision**: Implemented a `/components/ui` library of stateless primitives.
- **Reasoning**: To avoid the "prototype" pattern of inline styling and ensure that any future change to a button or card propagates globally.
- **Implementation**: Used a combination of Tailwind CSS for layout and CSS variables for colors to maintain theme flexibility.

### 2026-09-13: Dashboard Redesign
- **Decision**: Transitioned from a generic grid to an asymmetric "Command Center" layout.
- **Reasoning**: To prioritize the AI Study Brief and a curated knowledge feed over static, generic statistics.
- **Implementation**: Integrated `authApi.me()` for personalization and implemented intentional empty states for missing backend metrics to avoid fabrication.

### 2026-09-13: Courses Experience Redesign
- **Decision**: Refactored Courses from a simple list to a dual-layered experience (Directory $\rightarrow$ Workspace).
- **Reasoning**: The Workspace needs to be a high-density environment for resource management and AI interaction, requiring its own navigation (Tabs) and persistent AI presence.
- **Implementation**:
    - **Directory**: Removed mock data; used a clean grid of `Card` primitives.
    - **Workspace**: Implemented a tabbed interface (Overview, Knowledge, Resources, Exam) to prevent information overload.
    - **AI Integration**: Maintained the AI Tutor as a persistent side-panel to ensure AI is a core part of the workflow.



## Plan Modifications
*No modifications to the original redesign map yet.*
