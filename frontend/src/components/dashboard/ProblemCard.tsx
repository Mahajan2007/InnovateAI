"use client";

import React from "react";
import { Star } from "../Icons";
import { ReferenceResource } from "@/types/db";

export interface ProblemBlueprintMock {
  id: string;
  title: string;
  problemStatement: string;
  category: string;
  categoryLabel: string;
  difficulty: "Easy" | "Moderate" | "Advanced";
  techStack: string[];
  sdgGoals?: string[];
  currentSolutions?: string[];
  viewsCount: number;
  savesCount: number;
  createdAt: string;
  innovationScore?: number;
  expectedImpact?: string;
  targetUsers?: string;
  sdgPreference?: string;
  researchGap?: string;
  proposedSolution?: string;
  recommendations?: ReferenceResource[];
}

interface ProblemCardProps {
  blueprint: ProblemBlueprintMock;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClickDetails: (blueprint: ProblemBlueprintMock) => void;
}

export default function ProblemCard({
  blueprint,
  isSaved,
  onToggleSave,
  onClickDetails,
}: ProblemCardProps) {
  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "Easy":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "Moderate":
        return "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20";
      default:
        return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "climatetech":
        return "from-emerald-500/10 to-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20";
      case "healthtech":
        return "from-rose-500/10 to-orange-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
      case "edtech":
        return "from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      default:
        return "from-violet-500/10 to-purple-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20";
    }
  };

  return (
    <div className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full relative overflow-hidden">
      
      {/* Decorative hover gradient */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none -z-10" />

      <div className="space-y-4">
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getCategoryColor(blueprint.category)}`}>
            {blueprint.categoryLabel}
          </span>
          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getDifficultyColor(blueprint.difficulty)}`}>
            {blueprint.difficulty}
          </span>
        </div>

        {/* Title */}
        <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-50 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors line-clamp-1">
          {blueprint.title}
        </h4>

        {/* Short Problem Statement */}
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium line-clamp-3">
          {blueprint.problemStatement}
        </p>

        {/* Tech Tags preview */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {blueprint.techStack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-[10px] font-bold text-zinc-500 dark:text-zinc-400 font-mono"
            >
              {tech}
            </span>
          ))}
          {blueprint.techStack.length > 3 && (
            <span className="text-[9px] font-bold text-zinc-400 dark:text-zinc-500 flex items-center justify-center pl-1 font-mono">
              +{blueprint.techStack.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Footer / Actions */}
      <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
        {/* Views / Saves count */}
        <div className="text-[10px] font-semibold text-zinc-500 flex items-center gap-3">
          <span className="flex items-center gap-1">
            👁 {blueprint.viewsCount}
          </span>
          <span className="flex items-center gap-1">
            ⭐ {blueprint.savesCount}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Toggle save */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(blueprint.id);
            }}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isSaved
                ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                : "border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            }`}
            aria-label="Save blueprint"
          >
            <Star size={14} className={isSaved ? "fill-amber-500" : ""} />
          </button>
          
          {/* View Details */}
          <button
            onClick={() => onClickDetails(blueprint)}
            className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-colors cursor-pointer"
          >
            Review Blueprint
          </button>
        </div>
      </div>

    </div>
  );
}
