import React from "react";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { Button } from "./Button";

interface AIInsightProps {
  title: string;
  insight: string;
  type?: "discovery" | "warning" | "optimization";
  icon?: string;
}

export const AIInsightCard = ({ title, insight, type = "discovery", icon = "✨" }: AIInsightProps) => {
  const typeColors = {
    discovery: "border-l-blue-500 text-blue-500",
    warning: "border-l-amber-500 text-amber-500",
    optimization: "border-l-green-500 text-green-500",
  };

  return (
    <Card className="p-4 border-l-4 bg-[var(--bg-surface-elevated)] group hover:border-l-[var(--accent)] transition-all">
      <div className="flex items-start gap-3">
        <span className="text-lg">{icon}</span>
        <div className="flex flex-col gap-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--fg-muted)]">{title}</h4>
          <p className="text-sm text-[var(--fg-primary)] leading-relaxed">{insight}</p>
        </div>
      </div>
    </Card>
  );
};

interface RecommendationProps {
  title: string;
  description: string;
  actionLabel: string;
  onClick: () => void;
  priority?: "high" | "medium" | "low";
}

export const RecommendationCard = ({ title, description, actionLabel, onClick, priority = "medium" }: RecommendationProps) => {
  const priorityColors = {
    high: "bg-red-500/10 text-red-500 border-red-500/20",
    medium: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    low: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  };

  return (
    <Card className="p-4 flex flex-col gap-3 border-[var(--border)] hover:border-[var(--accent)] transition-all">
      <div className="flex items-center justify-between">
        <Badge variant="default" className={`${priorityColors[priority]} border`}>
          {priority.toUpperCase()} PRIORITY
        </Badge>
        <span className="text-xl">🎯</span>
      </div>
      <div className="flex flex-col gap-1">
        <h4 className="font-semibold text-[var(--fg-primary)]">{title}</h4>
        <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">{description}</p>
      </div>
      <Button variant="secondary" size="sm" onClick={onClick} className="w-full">
        {actionLabel}
      </Button>
    </Card>
  );
};

interface MasteryProps {
  label: string;
  percentage: number;
  status?: "mastered" | "learning" | "struggling";
}

export const MasteryIndicator = ({ label, percentage, status = "learning" }: MasteryProps) => {
  const color = status === "mastered" ? "var(--success)" : status === "struggling" ? "var(--warning)" : "var(--accent)";

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex justify-between items-center text-xs">
        <span className="text-[var(--fg-secondary)] font-medium">{label}</span>
        <span className="text-[var(--fg-primary)] font-bold">{percentage}%</span>
      </div>
      <div className="h-1.5 w-full bg-[var(--border-muted)] rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-1000"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

export const ConceptChip = ({ label, onClick, variant = "default" }: { label: string, onClick?: () => void, variant?: "default" | "accent" }) => (
  <button
    onClick={onClick}
    className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${
      variant === "accent"
        ? "bg-[var(--accent)] text-white"
        : "bg-[var(--bg-surface-alt)] text-[var(--fg-secondary)] border border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--fg-primary)]"
    }`}
  >
    {label}
  </button>
);

export const SourceReference = ({ source, onClick }: { source: any, onClick?: () => void }) => (
  <div
    onClick={onClick}
    className="flex items-center gap-2 p-2 rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border)] cursor-pointer hover:border-[var(--accent)] transition-all group"
  >
    <span className="text-[10px] font-bold text-[var(--accent)] bg-[var(--accent)]/10 px-1 rounded">
      {source.index || "•"}
    </span>
    <span className="text-xs text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)] truncate">
      {source.document_title || source.filename || "Unknown Source"}
    </span>
  </div>
);

export const StudyRecommendation = ({ topic, reason, action }: { topic: string, reason: string, action: string }) => (
  <div className="flex gap-3 p-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border)]">
    <div className="text-xl">📚</div>
    <div className="flex flex-col gap-1">
      <h4 className="text-sm font-semibold text-[var(--fg-primary)]">{topic}</h4>
      <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">{reason}</p>
      <div className="mt-2">
        <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-tighter">{action} →</span>
      </div>
    </div>
  </div>
);

export const KnowledgeStat = ({ label, value, trend, icon }: { label: string, value: string, trend?: string, icon: string }) => (
  <div className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)]">
    <div className="w-12 h-12 rounded-xl bg-[var(--bg-surface-alt)] flex items-center justify-center text-xl">
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-xs font-medium text-[var(--fg-muted)] uppercase tracking-wider">{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="text-xl font-bold text-[var(--fg-primary)]">{value}</span>
        {trend && <span className="text-[10px] text-green-500 font-bold">{trend}</span>}
      </div>
    </div>
  </div>
);
