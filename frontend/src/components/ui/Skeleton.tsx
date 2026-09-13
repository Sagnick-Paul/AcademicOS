"use client";

import React from "react";

type SkeletonVariant = "circle" | "rectangle";

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  variant?: SkeletonVariant;
  className?: string;
}

export const Skeleton = ({
  width = "100%",
  height = "1rem",
  variant = "rectangle",
  className = "",
}: SkeletonProps) => {
  const baseStyles = "bg-[var(--bg-surface-alt)] animate-pulse overflow-hidden";
  const variantStyles: Record<SkeletonVariant, string> = {
    circle: "rounded-full",
    rectangle: "rounded-md",
  };

  return (
    <div
      className={`
        ${baseStyles}
        ${variantStyles[variant]}
        ${className}
      `}
      style={{ width, height }}
    />
  );
};
