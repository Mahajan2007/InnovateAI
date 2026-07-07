"use client";

import React from "react";
import { Lightbulb, Code, Rocket, Shield } from "../Icons";

interface DomainCardProps {
  id: string;
  name: string;
  description: string;
  blueprintCount: number;
  gradient: string;
  iconName: string;
  isActive: boolean;
  onClick: () => void;
}

export default function DomainCard({
  name,
  description,
  blueprintCount,
  gradient,
  iconName,
  isActive,
  onClick,
}: DomainCardProps) {
  
  // Icon resolver
  const renderIcon = () => {
    const cls = "text-white";
    switch (iconName) {
      case "Leaf":
        return <Lightbulb size={20} className={cls} />;
      case "Activity":
        return <Code size={20} className={cls} />;
      case "BookOpen":
        return <Rocket size={20} className={cls} />;
      default:
        return <Shield size={20} className={cls} />;
    }
  };

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4.5 rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-36 group cursor-pointer ${
        isActive
          ? "border-violet-500 shadow-md ring-2 ring-violet-500/10 bg-violet-500/5 dark:bg-violet-500/10"
          : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700"
      }`}
    >
      {/* Decorative colored shine matching the gradient */}
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 rounded-full blur-xl pointer-events-none -z-10`} />

      <div className="flex items-start justify-between w-full">
        {/* Icon Circle */}
        <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${gradient} shadow-md shadow-violet-500/10 group-hover:scale-105 transition-transform duration-300`}>
          {renderIcon()}
        </div>
        
        {/* Count badge */}
        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
          {blueprintCount} Blueprints
        </span>
      </div>

      <div className="space-y-1">
        {/* Title */}
        <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-50 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
          {name}
        </h4>
        
        {/* Description */}
        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 leading-normal font-medium">
          {description}
        </p>
      </div>

    </button>
  );
}
