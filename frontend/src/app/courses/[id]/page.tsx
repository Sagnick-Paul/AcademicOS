"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { coursesApi } from "@/lib/api/courses";
import { documentsApi } from "@/lib/api/documents";
import { chatApi } from "@/lib/api/chat";
import { formatFileSize } from "@/lib/utils/format";
import { Course } from "@/types";

const MOCK_COURSES: Record<string, any> = {
  "mock-1": {
    name: "Advanced Machine Learning",
    subject: "Computer Science",
    semester: "Semester 4",
    credits: "4 Credits",
    progress: 65,
  },
  "mock-2": {
    name: "Quantum Physics I",
    subject: "Physics",
    semester: "Semester 2",
    credits: "3 Credits",
    progress: 40,
  },
  "mock-3": {
    name: "Discrete Mathematics",
    subject: "Mathematics",
    semester: "Semester 1",
    credits: "3 Credits",
    progress: 90,
  },
  "mock-4": {
    name: "Linear Algebra",
    subject: "Mathematics",
    semester: "Semester 2",
    credits: "3 Credits",
    progress: 15,
  },
  "mock-5": {
    name: "Data Structures",
    subject: "Computer Science",
    semester: "Semester 3",
    credits: "4 Credits",
    progress: 60,
  },
  "mock-6": {
    name: "Algorithm Design",
    subject: "Computer Science",
    semester: "Semester 4",
    credits: "4 Credits",
    progress: 30,
  },
};

export default function CourseWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const [activeFilter, setActiveFilter] = useState("All");

  // AI Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm your Course AI Assistant. I have access to all the materials in this course. How can I help you study today?" }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Course Data State
  const [course, setCourse] = useState<any | null>(null);
  const [resources, setResources] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsData, setSettingsData] = useState({ name: "", description: "", code: "" });
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    async function loadCourseData() {
      setIsLoading(true);
      try {
        if (courseId.startsWith("mock-")) {
          // Use mock data for demo courses
          const mockCourse = MOCK_COURSES[courseId] || MOCK_COURSES["mock-1"];
          // Fallback to an empty array since we deleted MOCK_RESOURCES
          setCourse(mockCourse);
          setResources([]);
        } else {
          // Fetch real data from API
          const courseData = await coursesApi.get(courseId);
          if (!courseData) {
            setError("Course not found");
            return;
          }
          setCourse(courseData);

          // Fetch real resources associated with this course
          const resList = await documentsApi.list({ course_id: courseId });
          setResources(resList);
        }
      } catch (e) {
        console.error("Failed to load course workspace", e);
        setError("An error occurred while loading the course workspace");
      } finally {
        setIsLoading(false);
      }
    }

    if (courseId) {
      loadCourseData();
    }
  }, [courseId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleOpenSettings = () => {
    setSettingsData({
      name: course?.name || "",
      description: course?.description || "",
      code: course?.code || "",
    });
    setIsSettingsOpen(true);
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const updated = await coursesApi.update(courseId, {
        name: settingsData.name,
        description: settingsData.description,
        code: settingsData.code,
      });
      setCourse(updated);
      setIsSettingsOpen(false);
    } catch (e: any) {
      console.error("Failed to update course", e);
      alert(e.message || "Failed to update course settings.");
    } finally {
      setIsUpdating(false);
    }
  };

  const filters = ["All", "Lecture Notes", "PYQs", "References", "Assignments"];

  const filteredResources = activeFilter === "All"
    ? resources
    : resources.filter(res => {
        const type = res.document_type || res.type;
        if (activeFilter === "Lecture Notes") return type === "lecture_notes";
        if (activeFilter === "PYQs") return type === "previous_year_question";
        if (activeFilter === "References") return type === "reference";
        if (activeFilter === "Assignments") return type === "assignment";
        return false;
      });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    try {
      let currentSessionId = sessionId;

      if (!currentSessionId) {
        const session = await chatApi.createSession({
          course_id: courseId,
          title: `Chat with ${course?.name}`,
        });
        currentSessionId = session.id;
        setSessionId(session.id);
      }

      const result = await chatApi.sendMessage(currentSessionId, {
        query: userMsg,
      });

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: result.assistant_message.content,
      }]);
    } catch (e) {
      console.error("Chat error:", e);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm sorry, I encountered an error while analyzing the documents. Please try again.",
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "#f0f2f5", fontFamily: "sans-serif" }}>
        <p style={{ color: "#666", fontSize: "16px" }}>Loading Course Workspace...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "#f0f2f5", fontFamily: "sans-serif" }}>
        <h1 style={{ fontSize: "24px", color: "#1a1a1a", marginBottom: "8px" }}>Course Not Found</h1>
        <p style={{ color: "#666", marginBottom: "24px" }}>The course you are looking for doesn't exist.</p>
        <button
          onClick={() => router.push("/courses")}
          style={{ padding: "10px 20px", backgroundColor: "#2170e4", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
        >
          Return to Courses
        </button>
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: "#f0f2f5",
      minHeight: "100vh",
      width: "100vw",
      fontFamily: "sans-serif",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Top Navigation Bar */}
      <div style={{
        height: "64px",
        backgroundColor: "white",
        borderBottom: "1px solid #e2e8f0",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        zIndex: 100,
        position: "sticky",
        top: 0
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            onClick={() => router.push("/courses")}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", color: "#666" }}
          >
            ←
          </button>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "12px", color: "#666", fontWeight: "500" }}>Courses / {course.name}</span>
            <span style={{ fontSize: "18px", fontWeight: "bold", color: "#1a1a1a" }}>{course.name}</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={handleOpenSettings}
            style={{
              padding: "8px 16px",
              backgroundColor: "white",
              border: "1px solid #ddd",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500",
              color: "#444"
            }}
          >
            Course Settings
          </button>
          <button
            onClick={() => setIsChatOpen(true)}
            style={{
              padding: "8px 16px",
              backgroundColor: "#2170e4",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600"
            }}
          >
            Course AI Assistant
          </button>
        </div>
      </div>

      {/* Course Header Section */}
      <div style={{
        padding: "40px 24px 24px 24px",
        maxWidth: "1200px",
        margin: "0 auto",
        width: "100%",
        boxSizing: "border-box"
      }}>
        <div style={{
          backgroundColor: "white",
          borderRadius: "24px",
          padding: "32px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px"
        }}>
          <div>
            <h1 style={{ fontSize: "32px", fontWeight: "bold", margin: "0 0 12px 0", color: "#1a1a1a" }}>
              {course.name}
            </h1>
            <div style={{ display: "flex", gap: "8px" }}>
              <span style={{
                backgroundColor: "#eef2ff",
                color: "#4f46e5",
                padding: "4px 12px",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: "600"
              }}>
                {course.subject}
              </span>
              <span style={{
                backgroundColor: "#f1f5f9",
                color: "#475569",
                padding: "4px 12px",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: "600"
              }}>
                {course.semester}
              </span>
              <span style={{
                backgroundColor: "#f0fdf4",
                color: "#16a34a",
                padding: "4px 12px",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: "600"
              }}>
                {course.credits}
              </span>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "14px", color: "#666", marginBottom: "8px" }}>Course Progress</div>
            <div style={{
              width: "200px",
              height: "12px",
              backgroundColor: "#e2e8f0",
              borderRadius: "6px",
              overflow: "hidden"
            }}>
              <div style={{
                width: `${course.progress}%`,
                height: "100%",
                backgroundColor: "#2170e4",
                transition: "width 0.5s ease"
              }} />
            </div>
            <div style={{ fontSize: "16px", fontWeight: "bold", marginTop: "8px", color: "#1a1a1a" }}>
              {course.progress}% Complete
            </div>
          </div>
        </div>

        {/* Resource Hub */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "24px",
          padding: "32px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
          display: "flex",
          flexDirection: "column",
          gap: "24px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", color: "#1a1a1a", margin: 0 }}>
              Course Resources
            </h2>
            <div style={{ display: "flex", gap: "8px" }}>
              {filters.map(filter => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "20px",
                    border: "1px solid #ddd",
                    fontSize: "13px",
                    fontWeight: "500",
                    cursor: "pointer",
                    backgroundColor: activeFilter === filter ? "#2170e4" : "white",
                    color: activeFilter === filter ? "white" : "#666",
                    transition: "all 0.2s"
                  }}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "20px"
          }}>
            {filteredResources.length > 0 ? (
              filteredResources.map(doc => (
                <div
                  key={doc.id}
                  onClick={() => router.push(`/documents/${doc.id}`)}
                  style={{
                    padding: "16px",
                    borderRadius: "16px",
                    border: "1px solid #e2e8f0",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    backgroundColor: "white"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.05)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.transform = "none";
                  }}
                >
                  <div style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    backgroundColor: `${doc.color || '#ddd'}20`,
                    color: doc.color || '#666',
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                    border: `1px solid ${doc.color || '#ddd'}40`
                  }}>
                    📄
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px", overflow: "hidden" }}>
                    <span style={{
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#1a1a1a",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis"
                    }}>
                      {doc.original_filename || doc.filename}
                    </span>
                    <span style={{ fontSize: "12px", color: "#666" }}>{formatFileSize(doc.file_size)} • {doc.document_type?.replace("_", " ") || doc.type?.replace("_", " ") || "Resource"}</span>
                  </div>
                </div>
              ))
            ) : (
              <div style={{
                gridColumn: "1 / -1",
                padding: "40px",
                textAlign: "center",
                color: "#94a3b8",
                fontSize: "16px"
              }}>
                No resources found for this filter.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Chat Drawer */}
      <div style={{
        position: "fixed",
        top: 0,
        right: isChatOpen ? 0 : "100%",
        width: "400px",
        height: "100vh",
        backgroundColor: "white",
        boxShadow: "-10px 0 30px rgba(0,0,0,0.1)",
        zIndex: 1000,
        transition: "right 0.3s ease-out",
        display: "flex",
        flexDirection: "column",
        borderLeft: "1px solid #e2e8f0"
      }}>
        <div style={{
          padding: "24px",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#f8fafc"
        }}>
          <div>
            <h3 style={{ fontSize: "18px", fontWeight: "bold", margin: 0, color: "#1a1a1a" }}>Course AI Assistant</h3>
            <span style={{ fontSize: "12px", color: "#2170e4", fontWeight: "600" }}>Context: {course.name} Resources</span>
          </div>
          <button
            onClick={() => setIsChatOpen(false)}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", color: "#666" }}
          >
            ✕
          </button>
        </div>

        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "16px"
        }}>
          {messages.map((msg, index) => (
            <div key={index} style={{
              display: "flex",
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}>
              <div style={{
                maxWidth: "80%",
                padding: "12px 16px",
                borderRadius: msg.role === 'user' ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                backgroundColor: msg.role === 'user' ? "#2170e4" : "#f1f5f9",
                color: msg.role === 'user' ? "white" : "#1a1a1a",
                fontSize: "14px",
                lineHeight: "1.5",
                boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {isTyping && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div style={{
                padding: "12px 16px",
                borderRadius: "16px 16px 16px 2px",
                backgroundColor: "#f1f5f9",
                color: "#666",
                fontSize: "13px",
                fontStyle: "italic"
              }}>
                AI is analyzing course materials...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form
          onSubmit={handleSendMessage}
          style={{
            padding: "24px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            gap: "12px",
            backgroundColor: "white"
          }}
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask about this course..."
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #ddd",
              fontSize: "14px",
              outline: "none"
            }}
          />
          <button
            type="submit"
            style={{
              padding: "12px 20px",
              backgroundColor: "#2170e4",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Send
          </button>
        </form>
      </div>

      {/* Course Settings Modal */}
      {isSettingsOpen && (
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
            backgroundColor: "white",
            padding: "32px",
            borderRadius: "24px",
            width: "450px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
            display: "flex",
            flexDirection: "column",
            gap: "24px"
          }}>
            <div>
              <h2 style={{ fontSize: "24px", fontWeight: "bold", margin: "0 0 8px 0", color: "#1a1a1a" }}>
                Course Settings
              </h2>
              <p style={{ fontSize: "14px", color: "#666", margin: 0 }}>
                Update the details of your course workspace.
              </p>
            </div>

            <form onSubmit={handleUpdateCourse} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "#444" }}>Course Name</label>
                <input
                  type="text"
                  value={settingsData.name}
                  onChange={(e) => setSettingsData({ ...settingsData, name: e.target.value })}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "#444" }}>Course Code</label>
                <input
                  type="text"
                  value={settingsData.code}
                  onChange={(e) => setSettingsData({ ...settingsData, code: e.target.value })}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "14px", fontWeight: "600", color: "#444" }}>Description</label>
                <textarea
                  value={settingsData.description}
                  onChange={(e) => setSettingsData({ ...settingsData, description: e.target.value })}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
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
                  onClick={() => setIsSettingsOpen(false)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "white",
                    color: "#666",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: isUpdating ? "#ccc" : "#2170e4",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    fontWeight: "600",
                    cursor: isUpdating ? "not-allowed" : "pointer"
                  }}
                >
                  {isUpdating ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
