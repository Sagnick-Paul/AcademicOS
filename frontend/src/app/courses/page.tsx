"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { coursesApi } from "@/lib/api/courses";
import { Course } from "@/types";
import {
  Button,
  Card,
  Badge,
  SectionHeader,
  EmptyState,
  Skeleton,
  Modal,
  Input,
  MasteryIndicator,
  AIInsightCard
} from "@/components/ui";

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

  const navItems = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Courses", path: "/courses" },
    { label: "Documents", path: "/documents" },
    { label: "Knowledge", path: "/knowledge" },
    { label: "Chat", path: "/chat" },
  ];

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

  async function handleDeleteCourse(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this course? This action cannot be undone.")) return;

    try {
      await coursesApi.remove(id);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (e: any) {
      console.error("Failed to delete course", e);
      alert(e.message || "Failed to delete course. Please try again.");
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen bg-[var(--bg-canvas)] overflow-hidden">
        <div className="hidden lg:flex w-64 bg-[var(--bg-surface-alt)] text-[var(--fg-primary)] flex-col p-6 gap-8 shrink-0 border-r border-[var(--border)]">
          <div className="text-xl font-bold tracking-tight text-[var(--fg-primary)]">AcademicOS</div>
          <nav className="flex flex-col gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="px-3 py-2 rounded-md text-sm font-medium text-[var(--fg-secondary)]"><div className="h-4 w-24 bg-[var(--border-muted)] rounded" /></div>
            ))}
          </nav>
        </div>
        <div className="flex-1 p-8 flex flex-col gap-8">
          <Skeleton height={60} width="300px" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton height={180} />
            <Skeleton height={180} />
            <Skeleton height={180} />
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
          onMenuToggle={() => setIsSidebarOpen(true)}
        />

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[var(--fg-primary)] mb-1">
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
                <Card
                  key={course.id}
                  className="p-5 hover:border-[var(--accent)] transition-all duration-200 cursor-pointer group"
                  onClick={() => router.push(`/courses/${course.id}`)}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="text-lg font-bold text-[var(--fg-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {course.name}
                      </h3>
                      {course.code && (
                        <span className="text-xs font-medium text-[var(--fg-secondary)] uppercase tracking-wider">
                          {course.code}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => handleDeleteCourse(course.id, e)}
                      className="p-2 text-[var(--fg-muted)] hover:text-red-500 transition-colors rounded-md hover:bg-red-500/10"
                      title="Delete Course"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 p-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border)]">
                      <MasteryIndicator
                        label="Course Mastery"
                        percentage={0}
                        status="learning"
                      />
                      <div className="flex items-center gap-2 text-[10px] text-[var(--fg-muted)] italic">
                        <span>✨ AI analyzing your materials...</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--fg-secondary)]">
                      <span>Last activity: {new Date(course.updated_at).toLocaleDateString()}</span>
                    </div>

                    <Button variant="secondary" size="sm" className="w-full">
                      Continue Learning
                    </Button>
                  </div>
                </Card>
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

      {/* Create Course Modal */}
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
