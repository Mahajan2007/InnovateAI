"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Brain, Sparkles, Check, ArrowRight } from "@/components/Icons";

interface WeekSprint {
  weekNumber: number;
  weekTitle: string;
  tasks: string[];
  estimatedHours: number;
  deliverables: string[];
  dependencies: string[];
  milestones: string[];
}

interface SprintPlanResponse {
  weeks: WeekSprint[];
}

const STATUS_MESSAGES = [
  "Mapping agile sprint timelines...",
  "Consulting AI Agile Coach...",
  "Calculating developer bandwidth allocations...",
  "Structuring deliverables, dependencies & milestone logs...",
];

export default function SprintPlannerPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/sprint-planner");
    }
  }, [user, authLoading, router]);

  // Input states
  const [projectGoal, setProjectGoal] = useState("");
  const [techStack, setTechStack] = useState("");
  const [teamSize, setTeamSize] = useState("1");

  // Output states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sprintPlan, setSprintPlan] = useState<SprintPlanResponse | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [statusIdx, setStatusIdx] = useState(0);

  // Cycling status messages during loading
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setStatusIdx((prev) => (prev + 1) % STATUS_MESSAGES.length);
      }, 2500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusIdx(0);
    setError("");
    setSprintPlan(null);

    try {
      const res = await fetch("/api/plan-sprints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectGoal,
          techStack,
          teamSize: Number(teamSize),
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate sprint plan.");
      }

      const data: SprintPlanResponse = await res.json();
      setSprintPlan(data);
      setSelectedWeek(1);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400 transition-colors duration-300">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-zinc-500 animate-pulse">Checking credentials...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const selectedWeekData = sprintPlan?.weeks.find((w) => w.weekNumber === selectedWeek);

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Title Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/20 bg-violet-500/5 text-violet-600 dark:text-violet-400 text-xs font-bold shadow-sm">
            <Sparkles size={14} />
            <span>AI Agile Sprints</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-650 dark:from-zinc-50 dark:via-zinc-200 dark:to-zinc-400">
            Interactive AI Sprint Planner
          </h1>
          <p className="text-sm sm:text-base text-zinc-550 dark:text-zinc-400 font-medium leading-relaxed">
            Generate a structured 6-week engineering roadmap. Our AI Agile Coach maps task priorities, estimates effort, highlights deliverables, tracks dependencies, and locks weekly milestones in a clean timeline view.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left panel: Input parameters */}
          <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mb-5 flex items-center gap-2">
              <Brain size={18} className="text-violet-500" />
              Configure Sprints
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Goal Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Project Goal *
                </label>
                <textarea
                  required
                  placeholder="e.g. Build a mobile barcode scanning tool that tracks Scope 3 food packaging carbon emissions and displays offset metrics on a Dashboard"
                  value={projectGoal}
                  onChange={(e) => setProjectGoal(e.target.value)}
                  rows={4}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none leading-relaxed resize-none text-zinc-800 dark:text-zinc-250 font-medium"
                />
              </div>

              {/* Tech Stack */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Tech Stack
                </label>
                <input
                  type="text"
                  placeholder="e.g. React Native, FastAPI, PostgreSQL, AWS"
                  value={techStack}
                  onChange={(e) => setTechStack(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-250 font-medium"
                />
              </div>

              {/* Team Size */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Team Size
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-250 font-semibold"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl text-xs text-red-605 dark:text-red-400 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <span>Plan Sprints</span>
                <ArrowRight size={14} />
              </button>
            </form>
          </div>

          {/* Right panel: Timeline & details */}
          <div className="lg:col-span-8 space-y-6">
            {/* Loading state */}
            {loading && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-6 shadow-sm min-h-[480px]">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
                  <Sparkles size={24} className="text-violet-500 animate-pulse" />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Mapping weekly sprints...</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed font-semibold animate-pulse">
                    {STATUS_MESSAGES[statusIdx]}
                  </p>
                </div>
              </div>
            )}

            {/* Empty state */}
            {!loading && !sprintPlan && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-6 shadow-sm min-h-[480px]">
                <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-950 text-zinc-400">
                  <Brain size={32} />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Sprint Architecture</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                    Enter your startup description or project goals on the left. The AI Sprint Planner will build a chronological roadmap outlining specific tasks, hours, deliverables, and dependencies for Weeks 1 to 6.
                  </p>
                </div>
              </div>
            )}

            {/* Results timelines */}
            {!loading && sprintPlan && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Horizontal Timeline Tracker */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-6">
                    Project Timeline (Weeks 1 - 6)
                  </h3>
                  
                  {/* Timeline track nodes */}
                  <div className="relative flex items-center justify-between">
                    {/* Connecting line */}
                    <div className="absolute left-0 right-0 h-0.5 bg-zinc-200 dark:bg-zinc-800 -z-0" />
                    
                    {sprintPlan.weeks.map((week) => {
                      const isActive = selectedWeek === week.weekNumber;
                      return (
                        <button
                          key={week.weekNumber}
                          onClick={() => setSelectedWeek(week.weekNumber)}
                          className="relative z-10 flex flex-col items-center group cursor-pointer focus:outline-none"
                        >
                          {/* Node circle */}
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 border shadow ${
                              isActive
                                ? "bg-gradient-to-r from-violet-600 to-indigo-600 border-violet-500 text-white ring-4 ring-violet-500/10 scale-110"
                                : "bg-white dark:bg-zinc-900 border-zinc-250 dark:border-zinc-800 text-zinc-500 hover:border-violet-500 hover:text-violet-600"
                            }`}
                          >
                            W{week.weekNumber}
                          </div>
                          {/* Hover tooltip label */}
                          <span
                            className={`absolute -bottom-6 text-[10px] font-bold whitespace-nowrap transition-colors duration-200 ${
                              isActive
                                ? "text-violet-600 dark:text-violet-400 font-extrabold"
                                : "text-zinc-400 group-hover:text-zinc-650"
                            }`}
                          >
                            Week {week.weekNumber}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="h-4" /> {/* Spacer for tooltip labels */}
                </div>

                {/* Selected Week Detail Card */}
                {selectedWeekData && (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm space-y-6 animate-in fade-in duration-100">
                    
                    {/* Header: Week number, title, and effort hours */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800/60 pb-5">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-extrabold tracking-widest text-violet-500">
                          Sprint Stage {selectedWeekData.weekNumber} of 6
                        </span>
                        <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-50">
                          {selectedWeekData.weekTitle}
                        </h3>
                      </div>
                      
                      {/* Hours budget badge */}
                      <div className="self-start sm:self-center px-3.5 py-1.5 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-xs font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
                        <span>Est: {selectedWeekData.estimatedHours} Hours</span>
                      </div>
                    </div>

                    {/* Timeline Grid detail logs */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      
                      {/* Tasks (Left column: 7 grid spans) */}
                      <div className="md:col-span-7 space-y-3">
                        <span className="text-[10px] uppercase font-extrabold tracking-widest text-zinc-400 dark:text-zinc-500 block">
                          Sprint Tasks
                        </span>
                        <ul className="space-y-3">
                          {selectedWeekData.tasks.map((task, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-650 dark:text-zinc-400 font-medium">
                              <span className="mt-0.5 flex-shrink-0 w-4.5 h-4.5 rounded-md bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-violet-500 flex items-center justify-center">
                                <Check size={10} />
                              </span>
                              <span className="leading-relaxed">{task}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Deliverables, Dependencies, and Milestones (Right column: 5 grid spans) */}
                      <div className="md:col-span-5 space-y-5">
                        {/* Milestone display */}
                        {selectedWeekData.milestones && selectedWeekData.milestones.length > 0 && (
                          <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-left space-y-1">
                            <span className="text-[9px] uppercase font-extrabold tracking-widest text-rose-600 dark:text-rose-400">
                              Week Milestone
                            </span>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 leading-normal">
                              {selectedWeekData.milestones[0]}
                            </p>
                          </div>
                        )}

                        {/* Deliverables logs */}
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase font-extrabold tracking-widest text-zinc-400 dark:text-zinc-500 block">
                            Deliverables
                          </span>
                          <ul className="space-y-1.5">
                            {selectedWeekData.deliverables.map((item, idx) => (
                              <li key={idx} className="text-xs text-zinc-650 dark:text-zinc-400 font-medium list-disc list-inside leading-relaxed">
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Dependencies logs */}
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase font-extrabold tracking-widest text-zinc-400 dark:text-zinc-500 block">
                            Dependencies
                          </span>
                          <ul className="space-y-1.5">
                            {selectedWeekData.dependencies.map((item, idx) => (
                              <li key={idx} className="text-xs text-zinc-500 dark:text-zinc-450 font-medium list-disc list-inside leading-relaxed">
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                      </div>
                    </div>

                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
