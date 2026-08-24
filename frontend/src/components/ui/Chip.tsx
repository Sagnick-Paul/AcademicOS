"use client";

import { ReactNode } from "react";
import styles from "./Chip.module.css";

interface ChipProps {
  children: ReactNode;
  variant?: "accent" | "neutral";
  onClick?: () => void;
  className?: string;
}

export function Chip({ children, variant = "accent", onClick, className }: ChipProps) {
  return (
    <span
      className={`${styles.chip} ${styles[variant]} ${className || ""}`}
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      {children}
    </span>
  );
}
