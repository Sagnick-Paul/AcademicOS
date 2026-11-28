"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardApi } from "@/lib/api/dashboard";
import { coursesApi } from "@/lib/api/courses";
import { documentsApi } from "@/lib/api/documents";
import { useAuth } from "@/lib/hooks/useAuth";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import {
  Button,
  Card,
  Skeleton,
  EmptyState,
} from "@/components/ui";
import { cn } from "@/lib/utils/cn";

interface DashboardStats {
  coursesCount: number | null;
  docsCount: number | null;
  tasksCount: number | null;
  progress: number | null;
  analyticsAvailable: boolean;
  isLoading: boolean;
  error: string | null;
  partialError: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, status } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    coursesCount: null,
    docsCount: null,
    tasksCount: null,
    progress: null,
    analyticsAvailable: false,
    isLoading: true,
    error: null,
    partialError: false,
  });

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const summary = await dashboardApi.getSummary();
        setStats({
          coursesCount: summary.courses_count.value,
          docsCount: summary.docs_count.value,
          tasksCount: summary.pending_tasks_count.value,
          progress: summary.academic_progress.value,
          analyticsAvailable: summary.analytics_available,
          isLoading: false,
          error: null,
          partialError: false,
        });
      } catch (e) {
        console.error("Failed to load dashboard summary, attempting fallbacks", e);

        // Partial Failure Resilience: Fallback to individual API calls for core stats
        try {
          const [coursesRes, docsRes] = await Promise.all([
            coursesApi.list(),
            documentsApi.list(),
          ]);
          setStats({
            coursesCount: coursesRes.items?.length || 0,
            docsCount: docsRes.length || 0,
            tasksCount: null,
            progress: null,
            analyticsAvailable: false,
            isLoading: false,
            error: null,
            partialError: true,
          });
        } catch (fallbackError) {
          console.error("Fallback failed", fallbackError);
          setStats(prev => ({
            ...prev,
            isLoading: false,
            error: "Failed to load academic stats."
          }));
        }
      }
    }

    if (status === "authenticated") {
      loadDashboardData();
    }
  }, [status]);

  if (status === "loading" || stats.isLoading) {
    return (
      <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <div className="flex-1 p-8 flex flex-col gap-8">
          <Skeleton height={64} width="300px" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton height={120} />
            <Skeleton height={120} />
            <Skeleton height={120} />
          </div>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null; // useAuth hook handles redirect to login
  }

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden font-sans">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar title="Dashboard" />

        <div className="flex-1 overflow-y-auto p-8">
          <div className="flex flex-col gap-8 max-w-6xl mx-auto">
            {/* Welcome Header */}
            <div>
              <h1 className="text-3xl font-bold text-[var(--fg-primary)] tracking-tight">
                Welcome back, {user?.full_name || "Student"}! 👋
              </h1>
              <p className="text-[var(--fg-secondary)] text-lg mt-1">
                Here is your current academic overview.
              </p>
            </div>

            {stats.error ? (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                {stats.error}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-[var(--bg-surface)] border-[var(--border)] flex flex-col gap-2">
                  <span className="text-sm font-medium text-[var(--fg-secondary)]">Active Courses</span>
                  <span className="text-4xl font-bold text-[var(--fg-primary)]">{stats.coursesCount ?? 0}</span>
                </Card>
                <Card className="p-6 bg-[var(--bg-surface)] border-[var(--border)] flex flex-col gap-2">
                  <span className="text-sm font-medium text-[var(--fg-secondary)]">Total Documents</span>
                  <span className="text-4xl font-bold text-[var(--fg-primary)]">{stats.docsCount ?? 0}</span>
                </Card>
                <Card className={cn(
                  "p-6 bg-[var(--bg-surface)] border-[var(--border)] flex flex-col gap-2",
                  stats.tasksCount === null && "opacity-60"
                )}>
                  <span className="text-sm font-medium text-[var(--fg-secondary)]">Pending Tasks</span>
                  <div className="flex flex-col gap-1">
                    <span className="text-4xl font-bold text-[var(--fg-primary)]">
                      {stats.tasksCount !== null ? stats.tasksCount : "—"}
                    </span>
                    {stats.tasksCount === null && (
                      <span className="text-[10px] text-[var(--fg-muted)] italic">
                        Task management isn't available yet
                      </span>
                    )}
                  </div>
                </Card>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               <Card className="p-6 bg-[var(--bg-surface)] border-[var(--border)]">
                 <h2 className="text-lg font-bold text-[var(--fg-primary)] mb-4">Academic Focus</h2>
                 <div className="flex flex-col gap-4">
                    {stats.progress !== null ? (
                      <div className="flex flex-col gap-2">
                         <div className="flex justify-between text-sm mb-1">
                           <span className="text-[var(--fg-secondary)]">Overall Progress</span>
                           <span className="font-medium text-[var(--fg-primary)]">{stats.progress}%</span>
                         </div>
                         <div className="h-2 w-full bg-[var(--bg-canvas)] rounded-full overflow-hidden">
                           <div
                             className="h-full bg-blue-500 transition-all duration-500"
                             style={{ width: `${stats.progress}%` }}
                           />
                         </div>
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--fg-secondary)]">
                        Progress tracking will appear as you build your learning history.
                      </p>
                    )}
                    <div className={cn(
                      "p-4 rounded-xl border text-center text-xs",
                      stats.analyticsAvailable
                        ? "bg-[var(--bg-canvas)] border-[var(--border)] text-[var(--fg-primary)]"
                        : "bg-[var(--bg-canvas)] border-dashed border-[var(--border)] text-[var(--fg-muted)]"
                    )}>
                      {stats.analyticsAvailable
                        ? "Analytics Engine Active"
                        : "Analytics will populate once sufficient learning activity exists"}
                    </div>
                 </div>
               </Card>

               <Card className="p-6 bg-[var(--bg-surface)] border-[var(--border)]">
                 <h2 className="text-lg font-bold text-[var(--fg-primary)] mb-4">Quick Actions</h2>
                 <div className="grid grid-cols-2 gap-3">
                    <Button onClick={() => router.push("/courses")} variant="secondary" className="justify-start">📚 My Courses</Button>
                    <Button onClick={() => router.push("/documents")} variant="secondary" className="justify-start">📄 Library</Button>
                    <Button onClick={() => router.push("/knowledge")} variant="secondary" className="justify-start">🕸️ Knowledge</Button>
                 </div>
               </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
