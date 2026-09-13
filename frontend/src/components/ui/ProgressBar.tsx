"use client";

import React from "react";

type ProgressColor = "accent" | "success" | "warning";

interface ProgressBarProps {
  value: number;
  color?: ProgressColor;
  className?: string;
  showValue?: boolean;
}

export const ProgressBar = ({
  value = 0,
  color = "accent",
  className = "",
  showValue = false,
}: ProgressBarProps) => {
  const clampedValue = Math.min(Math.max(value, 0), 100);

  const colorMap: Record<ProgressColor, string> = {
    accent: "bg-[var(--accent)]",
    success: "bg-[var(--success)]",
    warning: "bg-[var(--warning)]",
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {showValue && (
        <div className="flex justify-between text-[12px] font-medium text-[var(--fg-secondary)]">
          <span>Progress</span>
          <span>{clampedValue}%</span>
        </div>
      )}
      <div className="h-2 w-full bg-[var(--border-muted)] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ease-out ${colorMap[color]}`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
};
