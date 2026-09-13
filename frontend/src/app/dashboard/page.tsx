"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";

export default function DashboardPage() {
  const router = useRouter();

  const navItems = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Courses", path: "/courses" },
    { label: "Documents", path: "/documents" },
    { label: "Knowledge", path: "/knowledge" },
    { label: "Chat", path: "/chat" },
  ];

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
      {/* Sidebar */}
      <div style={{
        width: "260px",
        backgroundColor: "var(--bg-surface-alt)",
        color: "var(--fg-primary)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
        flexShrink: 0
      }}>
        {/* Logo Area */}
        <div style={{
          padding: "0 24px 32px 24px",
          fontSize: "20px",
          fontWeight: "bold",
          letterSpacing: "-0.5px",
          color: "var(--fg-primary)"
        }}>
          AcademicOS
        </div>

        {/* Nav Links */}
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
                color: item.label === "Dashboard" ? "var(--fg-primary)" : "var(--fg-secondary)",
                backgroundColor: item.label === "Dashboard" ? "rgba(255,255,255,0.1)" : "transparent",
                transition: "all 0.2s"
              }}>
              {item.label}
            </div>
          ))}
        </nav>
      </div>

      {/* Main Area */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}>
        {/* TOP BAR */}
        <TopBar title="Dashboard" />

        {/* Page Content */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "32px",
          display: "flex",
          flexDirection: "column",
          gap: "32px"
        }}>
          {/* Welcome Header */}
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "var(--fg-primary)", margin: 0 }}>
              Welcome back, User! 👋
            </h1>
            <p style={{ fontSize: "16px", color: "var(--fg-secondary)", margin: "4px 0 0 0" }}>
              Here is what's happening with your studies today.
            </p>
          </div>

          {/* Stat Cards Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "24px"
          }}>
            {[
              { label: "Active Courses", value: "4", color: "#2170e4" },
              { label: "Total Documents", value: "128", color: "#10b981" },
              { label: "Pending Tasks", value: "7", color: "#f59e0b" },
            ].map((stat) => (
              <div key={stat.label} style={{
                backgroundColor: "var(--bg-surface)",
                padding: "24px",
                borderRadius: "16px",
                boxShadow: "0 4px 6px var(--shadow)",
                border: "1px solid var(--border)",
                display: "flex",
                flexDirection: "column",
                gap: "8px"
              }}>
                <span style={{ fontSize: "14px", fontWeight: "500", color: "var(--fg-secondary)" }}>{stat.label}</span>
                <span style={{ fontSize: "32px", fontWeight: "bold", color: stat.color }}>{stat.value}</span>
              </div>
            ))}
          </div>

          {/* VISUALIZATIONS GRID */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "24px"
          }}>
            {/* Progress Bars Card */}
            <div style={{
              backgroundColor: "var(--bg-surface)",
              padding: "24px",
              borderRadius: "16px",
              border: "1px solid var(--border)",
              boxShadow: "0 4px 6px var(--shadow)"
            }}>
              <h2 style={{ fontSize: "18px", fontWeight: "bold", color: "var(--fg-primary)", marginBottom: "20px" }}>
                Course Progress
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {[
                  { name: "Advanced Machine Learning", progress: 75, color: "#2170e4" },
                  { name: "Quantum Physics I", progress: 40, color: "#10b981" },
                  { name: "Discrete Mathematics", progress: 90, color: "#f59e0b" },
                ].map((course) => (
                  <div key={course.name} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: "500" }}>
                      <span style={{ color: "var(--fg-primary)" }}>{course.name}</span>
                      <span style={{ color: "var(--fg-secondary)" }}>{course.progress}%</span>
                    </div>
                    <div style={{
                      height: "8px",
                      backgroundColor: "var(--border-muted)",
                      borderRadius: "4px",
                      overflow: "hidden"
                    }}>
                      <div style={{
                        width: `${course.progress}%`,
                        height: "100%",
                        backgroundColor: course.color,
                        borderRadius: "4px",
                        transition: "width 0.5s ease-out"
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pie Chart Card */}
            <div style={{
              backgroundColor: "var(--bg-surface)",
              padding: "24px",
              borderRadius: "16px",
              border: "1px solid var(--border)",
              boxShadow: "0 4px 6px var(--shadow)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center"
            }}>
              <h2 style={{ fontSize: "18px", fontWeight: "bold", color: "var(--fg-primary)", marginBottom: "20px", alignSelf: "flex-start" }}>
                Time Allocation
              </h2>

              <div style={{
                width: "180px",
                height: "180px",
                borderRadius: "50%",
                background: "conic-gradient(#2170e4 0% 40%, #10b981 40% 70%, #f59e0b 70% 100%)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                marginBottom: "24px"
              }} />

              {/* Chart Legend */}
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                width: "100%"
              }}>
                {[
                  { label: "Studying", color: "#2170e4", percentage: "40%" },
                  { label: "Research", color: "#10b981", percentage: "30%" },
                  { label: "Revision", color: "#f59e0b", percentage: "30%" },
                ].map((item) => (
                  <div key={item.label} style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "14px",
                    color: "var(--fg-primary)"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "12px", height: "12px", borderRadius: "2px", backgroundColor: item.color }} />
                      <span>{item.label}</span>
                    </div>
                    <span style={{ fontWeight: "600", color: "var(--fg-secondary)" }}>{item.percentage}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
