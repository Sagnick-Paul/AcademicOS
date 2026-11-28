import { apiFetch } from "@/lib/api/client";

export interface Metric<T> {
  value: T | null;
  is_available: boolean;
}

export interface DashboardSummary {
  courses_count: Metric<number>;
  docs_count: Metric<number>;
  pending_tasks_count: Metric<number>;
  academic_progress: Metric<number>;
  analytics_available: boolean;
}

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    return apiFetch<DashboardSummary>("/api/v1/dashboard/summary");
  },
};
