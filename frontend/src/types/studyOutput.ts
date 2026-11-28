import type { UUID } from "./api";

export interface StudyOutput {
  id: UUID;
  user_id: UUID;
  course_id: UUID | null;
  document_id: UUID | null;
  output_type: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface StudyOutputListResponse {
  items: StudyOutput[];
}

export interface GenerateRevisionSheetPayload {
  course_id?: UUID;
  document_id?: UUID;
  title?: string;
}
