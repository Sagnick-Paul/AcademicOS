"use client";

import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  elevated?: boolean;
}

export const Card = ({ children, className = "", elevated = false, ...props }: CardProps) => {
  return (
    <div
      className={`
        bg-[var(--bg-surface)]
        border border-[var(--border)]
        rounded-xl
        shadow-sm
        transition-shadow duration-200
        ${elevated ? "shadow-md bg-[var(--bg-surface-elevated)]" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};
