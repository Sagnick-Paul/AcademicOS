"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useTheme } from "@/lib/context/ThemeContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid email or password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      backgroundColor: "var(--bg-canvas)",
      minHeight: "100vh",
      width: "100vw",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "sans-serif",
      position: "relative"
    }}>
      <button
        onClick={toggleTheme}
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          padding: "8px 12px",
          borderRadius: "6px",
          border: "1px solid var(--border)",
          backgroundColor: "var(--bg-surface)",
          color: "var(--fg-primary)",
          cursor: "pointer",
          fontSize: "14px",
          display: "flex",
          alignItems: "center",
          gap: "4px"
        }}
      >
        {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
      </button>
      <div style={{
        backgroundColor: "var(--bg-surface)",
        padding: "60px",
        borderRadius: "24px",
        boxShadow: "0 20px 50px var(--shadow)",
        width: "480px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "32px",
        color: "var(--fg-primary)"
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "bold", margin: 0, color: "var(--fg-primary)" }}>Welcome Back</h1>
          <p style={{ fontSize: "16px", color: "var(--fg-secondary)", margin: 0 }}>Please enter your details to sign in</p>
        </div>

        {error && (
          <div style={{
            backgroundColor: "#fee2e2",
            color: "#b91c1c",
            padding: "12px",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: "500",
            textAlign: "center"
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" }}>
            <label style={{ fontSize: "15px", fontWeight: "600", color: "var(--fg-secondary)" }}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              style={{
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid var(--border)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--fg-primary)",
                fontSize: "16px",
                outline: "none",
                width: "100%",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" }}>
            <label style={{ fontSize: "15px", fontWeight: "600", color: "var(--fg-secondary)" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid var(--border)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--fg-primary)",
                fontSize: "16px",
                outline: "none",
                width: "100%",
                boxSizing: "border-box"
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: isLoading ? "var(--fg-muted)" : "var(--accent)",
              color: "white",
              padding: "16px",
              borderRadius: "10px",
              border: "none",
              fontSize: "18px",
              fontWeight: "600",
              cursor: isLoading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
              width: "100%",
              marginTop: "8px"
            }}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "15px",
          marginTop: "4px"
        }}>
          <a href="#" style={{ color: "var(--fg-secondary)", textDecoration: "none" }}>Forgot Password?</a>
          <a href="#" style={{ color: "var(--accent)", fontWeight: "600", textDecoration: "none" }}>Create Account</a>
        </div>
      </div>
    </div>
  );
}
