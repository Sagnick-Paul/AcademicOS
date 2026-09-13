"use client";

import React from "react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState = ({ icon, title, description, action, className = "" }: EmptyStateProps) => {
  return (
    <div className={`
      flex flex-col items-center justify-center text-center p-8 gap-4
      max-w-sm mx-auto
      ${className}
    `}>
      {icon && <div className="text-5xl mb-2">{icon}</div>}
      <h3 className="text-lg font-semibold text-[var(--fg-primary)]">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};
