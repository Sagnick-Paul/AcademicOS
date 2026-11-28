"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { coursesApi } from "@/lib/api/courses";
import { documentsApi } from "@/lib/api/documents";
import { Course } from "@/types";
import {
  Button,
  Card,
  EmptyState,
  Skeleton,
  Modal,
  Input,
} from "@/components/ui";

function CourseCard({
  course,
  onDelete,
}: {
  course: Course;
  onDelete: (id: string, name: string) => void;
}) {
  const router = useRouter();
  const [stats, setStats] = useState<{
    docCount: number;
    lectureCount: number;
    pyqCount: number;
    isLoading: boolean;
  }>({
    docCount: 0,
    lectureCount: 0,
    pyqCount: 0,
    isLoading: true,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const docs = await documentsApi.list({ course_id: course.id });
        setStats({
          docCount: docs.length,
          lectureCount: docs.filter((d: any) => d.document_type === "lecture_notes").length,
          pyqCount: docs.filter((d: any) => d.document_type === "previous_year_question").length,
          isLoading: false,
        });
      } catch (e) {
        console.error("Failed to load course stats", e);
        setStats(prev => ({ ...prev, isLoading: false }));
      }
    }
    loadStats();
  }, [course.id]);

  return (
    <Card
      className="p-6 hover:border-[var(--accent)] transition-all duration-200 cursor-pointer group bg-[var(--bg-surface)] border-[var(--border)] relative"
      onClick={() => router.push(`/courses/${course.id}`)}
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex flex-col gap-1 pr-2">
          <h3 className="text-xl font-bold text-[var(--fg-primary)] group-hover:text-[var(--accent)] transition-colors uppercase tracking-tight">
            {course.name}
          </h3>
          {course.code && (
            <span className="text-xs font-bold text-[var(--fg-secondary)] uppercase tracking-widest">
              {course.code}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(course.id, course.name);
          }}
          title="Delete Course"
          className="p-1.5 rounded-md text-[var(--fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {stats.isLoading ? (
          <div className="flex flex-col gap-2">
            <Skeleton height={12} width="60%" />
            <Skeleton height={12} width="40%" />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--fg-secondary)]">
              {stats.docCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="text-xs">📄</span> {stats.docCount} documents
                </span>
              )}
              {stats.lectureCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="text-xs">📝</span> {stats.lectureCount} lectures
                </span>
              )}
              {stats.pyqCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="text-xs">⏳</span> {stats.pyqCount} PYQs
                </span>
              )}
            </div>

            <div className="text-xs text-[var(--fg-muted)] italic">
              Last activity: {new Date(course.updated_at).toLocaleDateString()}
            </div>
          </div>
        )}

        <Button variant="secondary" size="sm" className="w-full mt-2 group-hover:bg-[var(--accent)] group-hover:text-white transition-colors">
          Continue Learning →
        </Button>
      </div>
    </Card>
  );
}

export default function CoursesPage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({
    name: "",
    code: "",
    description: "",
  });
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
    setIsLoading(true);
    try {
      const response = await coursesApi.list();
      setCourses(response.items || []);
    } catch (e) {
      console.error("Failed to load courses", e);
      setError("Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await coursesApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadCourses();
    } catch (e: any) {
      console.error("Failed to delete course", e);
      alert(e.message || "Failed to delete course. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!newCourse.name) {
      alert("Please enter the Course Name");
      return;
    }

    setIsCreating(true);
    try {
      await coursesApi.create({
        name: newCourse.name,
        code: newCourse.code || undefined,
        description: newCourse.description || undefined,
      });
      setNewCourse({ name: "", code: "", description: "" });
      setIsModalOpen(false);
      await loadCourses();
    } catch (e: any) {
      console.error("Failed to create course", e);
      const errorMessage = e.message || "Failed to create course. Please try again.";
      alert(errorMessage);
    } finally {
      setIsCreating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <div className="flex-1 p-8 flex flex-col gap-8">
          <Skeleton height={60} width="300px" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton height={200} />
            <Skeleton height={200} />
            <Skeleton height={200} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          title="My Courses"
        />

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-bold text-[var(--fg-primary)] tracking-tight">
                My Courses
              </h1>
              <p className="text-[var(--fg-secondary)] text-sm md:text-base">
                Your academic workspace.
              </p>
            </div>
            <Button onClick={() => setIsModalOpen(true)}>
              + Enroll New Course
            </Button>
          </div>

          {courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onDelete={(id, name) => setDeleteTarget({ id, name })}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No Courses Enrolled"
              description="Your workspace is empty. Start by enrolling in your first academic course."
              action={<Button onClick={() => setIsModalOpen(true)}>Enroll Now</Button>}
              className="py-20"
            />
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Course"
      >
        <p className="text-sm text-[var(--fg-secondary)] mb-6">
          Are you sure you want to delete <strong className="text-[var(--fg-primary)]">{deleteTarget?.name}</strong>? All associated files and data will remain in your library, but this course workspace will be permanently removed.
        </p>
        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="danger" className="flex-1" onClick={handleConfirmDelete} isLoading={isDeleting}>
            Delete Course
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Enroll New Course"
      >
        <p className="text-sm text-[var(--fg-secondary)] mb-6">
          Create a new course workspace to start organizing your materials.
        </p>
        <form onSubmit={handleCreateCourse} className="flex flex-col gap-4">
          <Input
            label="Course Name"
            placeholder="e.g. Advanced Machine Learning"
            value={newCourse.name}
            onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
            required
          />
          <Input
            label="Course Code (Optional)"
            placeholder="e.g. CS101"
            value={newCourse.code}
            onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[var(--fg-secondary)]">Description (Optional)</label>
            <textarea
              placeholder="Add a brief description..."
              value={newCourse.description}
              onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
              className="p-3 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--fg-primary)] text-sm outline-none focus:border-[var(--accent)] transition-all min-h-[80px] resize-none"
            />
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" className="flex-1" type="submit" disabled={isCreating}>
              {isCreating ? "Creating..." : "Create Course"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
