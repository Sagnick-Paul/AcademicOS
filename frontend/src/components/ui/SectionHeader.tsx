"use client";

import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export const SectionHeader = ({ title, subtitle, className = "" }: SectionHeaderProps) => {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <h2 className="text-[20px] font-semibold text-[var(--fg-primary)] leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[14px] text-[var(--fg-secondary)] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
