# Design: Global AI Tutor

## Vision
Transform the AI Tutor from a fragmented, page-specific tool into a unified, global academic companion. The AI Tutor should be a consistent presence across AcademicOS, dynamically adjusting its grounding context based on where the user is, while maintaining a single, fluid conversation history.

## Core Architecture

### 1. Context-Driven RAG (The Brain)
The system moves from **Session-Scoped Context** to **Request-Scoped Context**.

- **Global Session**: A `ChatSession` is now a general thread. It is no longer permanently linked to a course or document.
- **Dynamic Context**: Every message request carries a `ChatContext` object:
  - `global`: Search all documents owned by the user.
  - `course`: Search documents within a specific course.
  - `document`: Search chunks within a specific document.
- **Security**: The backend strictly validates that the `authenticated_user` owns the entity referenced in the `ChatContext` before performing any vector search.

### 2. Failure-Tolerant Persistence
To solve the "service unavailable" errors caused by citation failures, we implement a **Split-Commit Pattern**:
1. **User Message Save**: $\text{Insert User Message} \rightarrow \text{Commit}$.
2. **AI Generation**: $\text{RAG} \rightarrow \text{LLM} \rightarrow \text{Generate Answer}$.
3. **Assistant Message Save**: $\text{Insert Assistant Message} \rightarrow \text{Commit}$.
4. **Best-Effort Citations**: $\text{Insert Sources (Nested Transaction)}$. If this fails, log the error but **do not** roll back the assistant's answer.

### 3. Global UI (The Face)
- **Floating Interface**: A single `GlobalAITutor` component mounted in `layout.tsx`.
- **Context Awareness**: A `AIContextProvider` tracks the current route and automatically suggests the appropriate `ChatContext` (e.g., changing to "Course Context" when entering a Course Workspace).
- **Unified History**: Users can switch between existing global conversations regardless of the page they are on.

## Data Model Changes
- **`ChatSession`**: Removed `course_id` and `document_id`. (Implemented ✅)
- **`ChatMessage`**: Remains the core record of the turn.
- **`ChatMessageSource`**: Retains metadata for PDF page jumping and document references.
