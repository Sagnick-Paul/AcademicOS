"use client";

import React from "react";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  variant?: "ghost" | "primary" | "danger";
}

export const IconButton = ({
  icon,
  variant = "ghost",
  className = "",
  ...props
}: IconButtonProps) => {
  const variantStyles: Record<string, string> = {
    ghost: "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] hover:bg-[var(--bg-surface-alt)]",
    primary: "text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)]",
    danger: "text-red-500 hover:bg-red-50 hover:text-red-600",
  };

  return (
    <button
      className={`
        p-2 rounded-md transition-all duration-200 flex items-center justify-center
        ${variantStyles[variant]}
        ${className}
      `}
      {...props}
    >
      {icon}
    </button>
  );
};
