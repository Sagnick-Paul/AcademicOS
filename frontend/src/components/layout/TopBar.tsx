"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useTheme } from "@/lib/context/ThemeContext";

interface TopBarProps {
  title: string;
  showBackButton?: boolean;
  backPath?: string;
  children?: React.ReactNode;
}

export function TopBar({ title, showBackButton = false, backPath = "/dashboard", children }: TopBarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div style={{
      height: "64px",
      backgroundColor: "var(--bg-surface)",
      borderBottom: "1px solid var(--border)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 24px",
      flexShrink: 0,
      position: "relative",
      zIndex: 100
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {showBackButton && (
          <button
            onClick={() => router.push(backPath)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "20px",
              color: "var(--fg-secondary)",
              padding: "0"
            }}
          >
            ←
          </button>
        )}
        <span style={{ fontSize: "18px", fontWeight: "bold", color: "var(--fg-primary)" }}>
          {title}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px", position: "relative" }}>
        <button
          onClick={toggleTheme}
          style={{
            padding: "6px 12px",
            borderRadius: "6px",
            border: "1px solid var(--border)",
            backgroundColor: "var(--bg-surface)",
            color: "var(--fg-primary)",
            cursor: "pointer",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "4px",
            marginRight: "8px"
          }}
        >
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {children}
        </div>
        <div
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            cursor: "pointer",
            padding: "4px 8px",
            borderRadius: "20px",
            transition: "background 0.2s",
            backgroundColor: isMenuOpen ? "#f0f2f5" : "transparent"
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: "500", color: "#666" }}>
            {user?.full_name || "User Name"}
          </span>
          <div style={{
            width: "32px",
            height: "32px",
            backgroundColor: "#e2e8f0",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "12px",
            color: "#666",
            fontWeight: "bold"
          }}>
            {user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : "UN"}
          </div>
        </div>

        {isMenuOpen && (
          <div style={{
            position: "absolute",
            top: "45px",
            right: 0,
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: "12px",
            boxShadow: "0 10px 25px var(--shadow)",
            width: "160px",
            zIndex: 1000,
            overflow: "hidden"
          }}>
            <button
              onClick={() => {
                logout();
                router.push("/login");
              }}
              style={{
                width: "100%",
                padding: "12px 16px",
                backgroundColor: "transparent",
                border: "none",
                textAlign: "left",
                fontSize: "14px",
                color: "#ef4444",
                fontWeight: "500",
                cursor: "pointer",
                transition: "background 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--bg-surface-alt)"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
