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
    <div style={{ display: "flex", height: "100vh", width: "100vw", backgroundColor: "#f0f2f5", fontFamily: "sans-serif" }}>
      <div style={{ width: "20%", backgroundColor: "#1a1f2e", color: "white" }}>Navigation</div>
      <div style={{ width: "55%", padding: "20px" }}>Resources</div>
      <div style={{ width: "25%", backgroundColor: "white", borderLeft: "1px solid #ddd" }}>AI Assistant</div>
    </div>
  );
}
