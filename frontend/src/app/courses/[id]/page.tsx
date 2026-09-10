"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { coursesApi } from "@/lib/api/courses";

export default function CourseWorkspace() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);

  useEffect(() => {
    coursesApi.get(id as string).then(setCourse).catch(console.error);
  }, [id]);

  if (!course) return <div style={{ background: "#f0f2f5", height: "100vh" }}>Loading Course...</div>;

  return (
    <>
      <div style={{
        height: "60px",
        backgroundColor: "white",
        borderBottom: "1px solid #e2e8f0",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        position: "fixed",
        top: 0,
        width: "100%",
        zIndex: 10,
        boxSizing: "border-box"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <a href="/courses" style={{ color: "#666", textDecoration: "none", fontSize: "14px" }}>Courses</a>
          <span style={{ color: "#ddd" }}>→</span>
          <h1 style={{ fontSize: "18px", fontWeight: "bold", margin: 0 }}>{course.name}</h1>
          <span style={{ padding: "2px 8px", backgroundColor: "#f1f5f9", borderRadius: "4px", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>
            {course.code}
          </span>
        </div>
        <button style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #ddd", backgroundColor: "white", cursor: "pointer", fontSize: "14px" }}>
          Course Settings
        </button>
      </div>
      <div style={{ display: "flex", height: "100vh", width: "100vw", backgroundColor: "#f0f2f5", fontFamily: "sans-serif", marginTop: "60px" }}>
        <div style={{ width: "20%", backgroundColor: "#1a1f2e", color: "white" }}>Navigation</div>
        <div style={{ width: "55%", padding: "20px" }}>Resources</div>
        <div style={{ width: "25%", backgroundColor: "white", borderLeft: "1px solid #ddd" }}>AI Assistant</div>
      </div>
    </>
  );
}
