"use client";

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = ({ label, error, className = "", ...props }: InputProps) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-[13px] font-semibold text-[var(--fg-secondary)]">
          {label}
        </label>
      )}
      <input
        className={`
          px-3 py-2 rounded-md border bg-[var(--bg-surface)] text-[var(--fg-primary)]
          outline-none transition-all duration-200
          ${error ? "border-red-500 focus:border-red-600" : "border-[var(--border)] focus:border-[var(--accent)]"}
          ${className}
        `}
        {...props}
      />
      {error && <span className="text-[12px] text-red-500">{error}</span>}
    </div>
  );
};
