"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { login } = useAuth();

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
      backgroundColor: "#f0f2f5",
      minHeight: "100vh",
      width: "100vw",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "sans-serif"
    }}>
      <div style={{
        backgroundColor: "white",
        padding: "60px",
        borderRadius: "24px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
        width: "480px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "32px"
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "bold", margin: 0, color: "#1a1a1a" }}>Welcome Back</h1>
          <p style={{ fontSize: "16px", color: "#666", margin: 0 }}>Please enter your details to sign in</p>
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
            <label style={{ fontSize: "15px", fontWeight: "600", color: "#444" }}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              style={{
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid #ddd",
                fontSize: "16px",
                outline: "none",
                width: "100%",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" }}>
            <label style={{ fontSize: "15px", fontWeight: "600", color: "#444" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid #ddd",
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
              backgroundColor: isLoading ? "#94a3b8" : "#2170e4",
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
          <a href="#" style={{ color: "#666", textDecoration: "none" }}>Forgot Password?</a>
          <a href="#" style={{ color: "#2170e4", fontWeight: "600", textDecoration: "none" }}>Create Account</a>
        </div>
      </div>
    </div>
  );
}
