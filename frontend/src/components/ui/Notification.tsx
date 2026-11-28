"use client";

import React, { useEffect } from "react";

interface NotificationProps {
  type: "success" | "error";
  message: string;
  onClose: () => void;
  duration?: number;
}

export const Notification = ({ type, message, onClose, duration = 3000 }: NotificationProps) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const isSuccess = type === "success";

  return (
    <div className="fixed inset-0 z-[110] pointer-events-none flex items-center justify-center">
      <div className="pointer-events-auto animate-in fade-in zoom-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] shadow-2xl min-w-[320px] max-w-md">
          <div className={`
            w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0
            ${isSuccess ? "bg-green-500" : "bg-red-500"}
          `}>
            {isSuccess ? "✓" : "✕"}
          </div>
          <span className="text-sm font-medium text-[var(--fg-primary)] flex-1">
            {message}
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[var(--fg-muted)] hover:bg-[var(--bg-surface-alt)] transition-colors"
          >
            <span className="text-sm">✕</span>
          </button>
        </div>
      </div>
    </div>
  );
};
