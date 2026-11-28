import { apiFetch } from "./client";
import { API_PATHS } from "@/lib/constants/api";
import type {
  GenerateRevisionSheetPayload,
  StudyOutput,
  StudyOutputListResponse,
} from "@/types";

export const studyOutputsApi = {
  list(params?: { course_id?: string; document_id?: string }): Promise<StudyOutputListResponse> {
    const query = new URLSearchParams();
    if (params?.course_id) query.set("course_id", params.course_id);
    if (params?.document_id) query.set("document_id", params.document_id);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return apiFetch<StudyOutputListResponse>(`${API_PATHS.studyOutputs.list}${suffix}`);
  },

  generateRevisionSheet(payload: GenerateRevisionSheetPayload): Promise<StudyOutput> {
    return apiFetch<StudyOutput>(API_PATHS.studyOutputs.generateRevisionSheet, {
      method: "POST",
      body: payload,
    });
  },

  remove(id: string): Promise<void> {
    return apiFetch<void>(API_PATHS.studyOutputs.deleteById(id), {
      method: "DELETE",
    });
  },
};
