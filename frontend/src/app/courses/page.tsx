"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { coursesApi } from "@/lib/api/courses";
import { Course } from "@/types";

export default function CoursesPage() {
  const router = useRouter();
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

  const mockCourses = [
    { id: "mock-1", name: "Advanced Machine Learning", progress: 75, color: "#2170e4", lessons: "24/32 Lessons", thumbnail: "#dbeafe" },
    { id: "mock-2", name: "Quantum Physics I", progress: 40, color: "#10b981", lessons: "8/20 Lessons", thumbnail: "#dcfce7" },
    { id: "mock-3", name: "Discrete Mathematics", progress: 90, color: "#f59e0b", lessons: "18/20 Lessons", thumbnail: "#fef3c7" },
    { id: "mock-4", name: "Linear Algebra", progress: 15, color: "#ef4444", lessons: "3/20 Lessons", thumbnail: "#fee2e2" },
    { id: "mock-5", name: "Data Structures", progress: 60, color: "#8b5cf6", lessons: "12/20 Lessons", thumbnail: "#ede9fe" },
    { id: "mock-6", name: "Algorithm Design", progress: 30, color: "#06b6d4", lessons: "6/20 Lessons", thumbnail: "#cffafe" },
  ];

  const displayCourses = courses.length > 0 ? courses : mockCourses;

  if (isLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "var(--bg-canvas)", fontFamily: "sans-serif" }}>
        <p style={{ color: "var(--fg-secondary)", fontSize: "16px" }}>Loading your courses...</p>
      </div>
    );
  }

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      width: "100vw",
      backgroundColor: "var(--bg-canvas)",
      fontFamily: "sans-serif",
      margin: 0,
      padding: 0,
      overflow: "hidden"
    }}>
      <div style={{
        width: "260px",
        backgroundColor: "var(--bg-surface-alt)",
        color: "var(--fg-primary)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
        flexShrink: 0
      }}>
        <div style={{
          padding: "0 24px 32px 24px",
          fontSize: "20px",
          fontWeight: "bold",
          letterSpacing: "-0.5px",
          color: "var(--fg-primary)"
        }}>
          AcademicOS
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {navItems.map((item) => (
            <div
              key={item.label}
              onClick={() => router.push(item.path)}
              style={{
                padding: "12px 24px",
                fontSize: "14px",
                fontWeight: "500",
                cursor: "pointer",
                color: item.label === "Courses" ? "var(--fg-primary)" : "var(--fg-secondary)",
                backgroundColor: item.label === "Courses" ? "rgba(255,255,255,0.1)" : "transparent",
                transition: "all 0.2s"
              }}>
              {item.label}
            </div>
          ))}
        </nav>
      </div>

      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}>
        <TopBar title="My Courses" />

        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "32px",
          display: "flex",
          flexDirection: "column",
          gap: "32px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "var(--fg-primary)", margin: 0 }}>
              Your Learning Journey
            </h1>
            <button
              onClick={() => setIsModalOpen(true)}
              style={{
                backgroundColor: "var(--accent)",
                color: "white",
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                fontWeight: "600",
                cursor: "pointer",
                fontSize: "14px"
              }}>
              + Enroll New Course
            </button>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "24px"
          }}>
            {displayCourses.map((course: any) => (
              <div key={course.id || course.title} style={{
                backgroundColor: "var(--bg-surface)",
                borderRadius: "16px",
                border: "1px solid var(--border)",
                boxShadow: "0 4px 6px var(--shadow)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                transition: "transform 0.2s",
                cursor: "pointer"
              }} onClick={() => router.push(`/courses/${course.id || "mock-1"}`)}>
                <div style={{
                  height: "160px",
                  backgroundColor: course.thumbnail || "#dbeafe",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "40px"
                }}>
                  📚
                </div>

                <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                    <h3 style={{ fontSize: "18px", fontWeight: "bold", color: "#1a1a1a", margin: 0, lineHeight: "1.4" }}>
                      {course.name || course.title}
                    </h3>
                  </div>

                  <div style={{ fontSize: "13px", color: "var(--fg-secondary)", fontWeight: "500" }}>
                    {course.lessons || "Details available in workspace"}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: "600", color: "#666" }}>
                      <span>Progress</span>
                      <span>{course.progress}%</span>
                    </div>
                    <div style={{
                      height: "6px",
                      backgroundColor: "#e2e8f0",
                      borderRadius: "3px",
                      overflow: "hidden"
                    }}>
                      <div style={{
                        width: `${course.progress}%`,
                        height: "100%",
                        backgroundColor: course.color || "#2170e4",
                        borderRadius: "3px"
                      }} />
                    </div>
                  </div>

                  <button style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--accent)",
                    border: "1px solid var(--accent)",
                    padding: "10px",
                    borderRadius: "8px",
                    fontWeight: "600",
                    fontSize: "14px",
                    cursor: "pointer",
                    marginTop: "4px",
                    transition: "all 0.2s"
                  }}>
                    Continue Learning
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Course Modal */}
      {isModalOpen && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1000,
          backdropFilter: "blur(4px)"
        }}>
          <div style={{
            backgroundColor: "var(--bg-surface)",
            padding: "32px",
            borderRadius: "24px",
            width: "450px",
            boxShadow: "0 20px 50px var(--shadow)",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            color: "var(--fg-primary)"
          }}>
            <div>
              <h2 style={{ fontSize: "24px", fontWeight: "bold", margin: "0 0 8px 0", color: "var(--fg-primary)" }}>
                Enroll New Course
              </h2>
              <p style={{ fontSize: "14px", color: "var(--fg-secondary)", margin: 0 }}>
                Create a new course workspace to start organizing your materials.
              </p>
            </div>

            <form onSubmit={handleCreateCourse} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "var(--fg-secondary)" }}>Course Name</label>
                <input
                  type="text"
                  placeholder="e.g. Advanced Machine Learning"
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--fg-primary)",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "var(--fg-secondary)" }}>Course Code (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. CS101"
                  value={newCourse.code}
                  onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--fg-primary)",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "var(--fg-secondary)" }}>Description (Optional)</label>
                <textarea
                  placeholder="Add a brief description..."
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--fg-primary)",
                    fontSize: "14px",
                    outline: "none",
                    minHeight: "80px",
                    resize: "none"
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--fg-secondary)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: isCreating ? "var(--fg-muted)" : "var(--accent)",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "600",
                    cursor: isCreating ? "not-allowed" : "pointer"
                  }}
                >
                  {isCreating ? "Creating..." : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
