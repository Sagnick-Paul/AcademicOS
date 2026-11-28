"use client";

import React from "react";
import { Button } from "./Button";

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Modal = ({ isOpen, onClose, title, children, className = "" }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-opacity">
      <div
        className={`
          bg-[var(--bg-surface)] border border-[var(--border)]
          rounded-2xl w-full max-w-md overflow-hidden
          shadow-2xl animate-in fade-in zoom-in duration-200
          ${className}
        `}
      >
        {(title || onClose) && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--bg-surface-elevated)]">
            {title && <h3 className="text-lg font-semibold text-[var(--fg-primary)]">{title}</h3>}
            <button
              onClick={onClose}
              className="p-1 rounded-md text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-alt)] transition-colors"
            >
              <span className="text-xl leading-none">✕</span>
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
