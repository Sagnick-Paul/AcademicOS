"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const router = useRouter();
  const paths = ["/dashboard", "/courses", "/documents", "/knowledge", "/chat"];

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: "📊" },
    { label: "Courses", path: "/courses", icon: "📚" },
    { label: "Documents", path: "/documents", icon: "📄" },
    { label: "Knowledge", path: "/knowledge", icon: "🕸️" },
    { label: "Chat", path: "/chat", icon: "🤖" },
  ];

  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/dashboard';

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="w-64 bg-[var(--bg-surface-alt)] text-[var(--fg-primary)] flex flex-col p-6 gap-8 shrink-0 border-r border-[var(--border)] h-screen hidden lg:flex">
        <div className="text-xl font-bold tracking-tight text-[var(--fg-primary)]">
          AcademicOS
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <div
              key={item.label}
              onClick={() => router.push(item.path)}
              className={`
                px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-all duration-200 flex items-center gap-3
                ${currentPath === item.path
                  ? "text-[var(--fg-primary)] bg-[var(--bg-surface)] shadow-sm"
                  : "text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--fg-primary)]"}
              `}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </nav>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Mobile Drawer */}
      <div className={`
        fixed top-0 left-0 h-full w-72 bg-[var(--bg-surface-alt)] z-50 transition-transform duration-300 ease-in-out transform
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:hidden border-r border-[var(--border)]
      `}>
        <div className="p-6 flex flex-col gap-8">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xl font-bold tracking-tight text-[var(--fg-primary)]">
              AcademicOS
            </div>
            <button onClick={onClose} className="p-2 text-[var(--fg-muted)] hover:text-[var(--fg-primary)]">
              ✕
            </button>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <div
                key={item.label}
                onClick={() => {
                  router.push(item.path);
                  onClose();
                }}
                className={`
                  px-3 py-2 rounded-md text-sm font-medium cursor-pointer transition-all duration-200 flex items-center gap-3
                  ${currentPath === item.path
                    ? "text-[var(--fg-primary)] bg-[var(--bg-surface)] shadow-sm"
                    : "text-[var(--fg-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--fg-primary)]"}
                `}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
