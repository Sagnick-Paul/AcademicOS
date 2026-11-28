# Design Progress: Global AI Tutor

## Status Summary
- **Current Phase**: Phase 3 (Context Model)
- **Overall Progress**: 25%
- **Next Milestone**: Implement `ChatContext` schema and validation.

## Implementation Checklist

### Phase 0: Inventory & Safety
- [x] Trace full AI Tutor dependency chain (Frontend $\rightarrow$ API $\rightarrow$ Service $\rightarrow$ DB)
- [x] Identify files for removal vs. preservation
- [x] Produce final dependency map

### Phase 1: Remove Old Architecture
- [x] Remove scoped endpoints in `chat.py`
- [x] Remove scoped logic in `chat_service.py`
- [x] Remove page-specific AI components from courses/documents pages

### Phase 2: Global Chat Data Model
- [x] Refactor `ChatSession` model (remove `course_id`, `document_id`)
- [x] Create Alembic migration for schema update

### Phase 3: Context Model
- [ ] Implement `ChatContext` Pydantic schema
- [ ] Implement context validation logic

### Phase 4: Unified Chat API
- [ ] Create canonical `POST /api/v1/chat` endpoint
- [ ] Implement request/response schemas

### Phase 5: Global Chat Service
- [x] Implement split-commit persistence logic
- [ ] Implement context-based routing to RAG

### Phase 6: Context-Aware RAG
- [x] Update `RAGService` to handle `ChatContext`
- [ ] Implement owner-enforced filtering for Global/Course/Document modes

### Phase 7 & 8: Global Frontend Tutor
- [ ] Create `AIContextProvider` for route-based context
- [ ] Build `GlobalAITutor` floating component
- [ ] Integrate into root `layout.tsx`

### Phase 9-14: Polish, Security & Testing
- [ ] Session management (Rename/Delete/Switch)
- [ ] Citation navigation (PDF page jumps)
- [ ] Security isolation tests (User/Course/Document)
- [ ] Full E2E verification
