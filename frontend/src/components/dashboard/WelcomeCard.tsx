"use client";

import React from "react";
import { Sparkles, Brain, Lightbulb } from "../Icons";

interface WelcomeCardProps {
  displayName: string;
  savedCount: number;
  onGenerateClick: () => void;
}

export default function WelcomeCard({
  displayName,
  savedCount,
  onGenerateClick,
}: WelcomeCardProps) {
  
  // Custom greeting based on time of day
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good morning";
    if (hr < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 shadow-sm overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
      
      {/* Background glowing blobs */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-violet-600/10 rounded-full blur-2xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl pointer-events-none -z-10" />

      {/* Greeting info */}
      <div className="space-y-3 text-center md:text-left max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-violet-500/10 bg-violet-500/5 text-violet-600 dark:text-violet-400 text-xs font-semibold">
          <Sparkles size={12} />
          Welcome back to the Sandbox
        </div>
        
        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          {getGreeting()}, <span className="text-violet-500">{displayName}</span>!
        </h3>
        
        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
          Ready to launch your next venture? Browse curated real-world problem statements, check your bookmarked libraries, or generate a custom engineering blueprint.
        </p>

        {/* Mini Stats row */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            <span className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-800"><Brain size={14} className="text-violet-500" /></span>
            <span>4 Domains Active</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            <span className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-800"><Lightbulb size={14} className="text-amber-500" /></span>
            <span>{savedCount} Saved Blueprints</span>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <button
        onClick={onGenerateClick}
        className="flex-shrink-0 w-full md:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-md shadow-violet-500/15 hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
      >
        <span>Generate Blueprint</span>
        <Sparkles size={16} />
      </button>

    </div>
  );
}
