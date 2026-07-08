"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Brain, Users, Check, Sparkles } from "@/components/Icons";

interface RoleRecommendation {
  name: string;
  status: "User Preferred" | "Recommended Partner";
  rationale: string;
  responsibilities: string[];
}

interface TeamRecommendationResponse {
  teamSize: number;
  roles: RoleRecommendation[];
  collaborationPlan: string;
  userRoleIntegration: string;
}

const AVAILABLE_ROLES = [
  "Backend Developer",
  "Frontend Developer",
  "UI Designer",
  "AI Engineer",
  "Cloud Engineer",
  "Project Manager",
];

const EXPERIENCE_LEVELS = [
  "Beginner (0-2 years)",
  "Intermediate (2-5 years)",
  "Senior (5+ years)",
];

const STATUS_MESSAGES = [
  "Evaluating user profile & core skill matrix...",
  "Consulting AI Innovation Mentor for ideal roles...",
  "Balancing task dependencies and scope allocation...",
  "Synthesizing sprint structure & team collaboration plan...",
];

export default function TeamBuilderPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/team-builder");
    }
  }, [user, authLoading, router]);

  // Input states
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState("Intermediate (2-5 years)");
  const [interests, setInterests] = useState("");
  const [preferredRole, setPreferredRole] = useState("Frontend Developer");

  // Flow states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recommendation, setRecommendation] = useState<TeamRecommendationResponse | null>(null);
  const [activeRoleTab, setActiveRoleTab] = useState<string>("");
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
    setRecommendation(null);

    // Extract raw experience string (e.g. "Intermediate" from "Intermediate (2-5 years)")
    const rawExperience = experience.split(" ")[0];

    try {
      const res = await fetch("/api/recommend-team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills,
          experience: rawExperience,
          interests,
          preferredRole,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate recommendations.");
      }

      const data: TeamRecommendationResponse = await res.json();
      setRecommendation(data);
      if (data.roles && data.roles.length > 0) {
        // Default active tab to the user's role
        const userPreferredRole = data.roles.find((r) => r.status === "User Preferred");
        setActiveRoleTab(userPreferredRole ? userPreferredRole.name : data.roles[0].name);
      }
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

  const activeRoleData = recommendation?.roles.find((r) => r.name === activeRoleTab);

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Title Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/20 bg-violet-500/5 text-violet-600 dark:text-violet-400 text-xs font-bold shadow-sm">
            <Users size={14} />
            <span>AI Team Alignment</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-650 dark:from-zinc-50 dark:via-zinc-200 dark:to-zinc-400">
            Collaborative AI Team Builder
          </h1>
          <p className="text-sm sm:text-base text-zinc-550 dark:text-zinc-400 font-medium leading-relaxed">
            Assemble your high-performing hackathon or startup team. Specify your personal profile, and our AI Innovation Mentor will match you with complementary roles, optimized team sizes, and specific sprint responsibilities.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form inputs: Left column (5 grid spans on large screens) */}
          <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
              <Brain size={18} className="text-violet-500" />
              Configure Profile
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Preferred Role Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Preferred Role *
                </label>
                <select
                  value={preferredRole}
                  onChange={(e) => setPreferredRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none cursor-pointer text-zinc-800 dark:text-zinc-250 font-semibold"
                >
                  {AVAILABLE_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              {/* Experience dropdown */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Experience Level *
                </label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none cursor-pointer text-zinc-800 dark:text-zinc-250 font-semibold"
                >
                  {EXPERIENCE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              {/* Skills Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Your Skills *
                </label>
                <textarea
                  required
                  placeholder="e.g. React, Tailwind CSS, TypeScript, Firebase authentication, client dashboards"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none leading-relaxed resize-none text-zinc-800 dark:text-zinc-250 font-medium"
                />
              </div>

              {/* Project Interests */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Project Interests & Goals
                </label>
                <input
                  type="text"
                  placeholder="e.g. HealthTech prediction tools, carbon tracking calculators"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-250 font-medium"
                />
              </div>

              {/* Error boundary display */}
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl text-xs text-red-650 dark:text-red-400 font-medium">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-violet-500/10 flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Assemble AI Team</span>
                <Sparkles size={14} />
              </button>
            </form>
          </div>

          {/* Output Results: Right column (7 grid spans on large screens) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Loading state */}
            {loading && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-6 shadow-sm min-h-[450px]">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
                  <Users size={24} className="text-violet-500 animate-pulse" />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Consulting Innovation Mentor...</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-semibold animate-pulse">
                    {STATUS_MESSAGES[statusIdx]}
                  </p>
                </div>
              </div>
            )}

            {/* Empty state when page loads */}
            {!loading && !recommendation && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-6 shadow-sm min-h-[450px]">
                <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-950 text-zinc-400">
                  <Users size={32} />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Assemble Collaborators</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                    Submit your profile parameters on the left to structure your project team size, balance responsibilities, and map a collaboration blueprint.
                  </p>
                </div>
              </div>
            )}

            {/* Results Display */}
            {!loading && recommendation && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Team Size Summary Card */}
                <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-6 text-white shadow-md flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-extrabold tracking-widest text-violet-200">Recommended Team Size</span>
                    <h3 className="text-2xl font-black">{recommendation.teamSize} Members</h3>
                  </div>
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center shadow-inner">
                    <Users size={24} className="text-white" />
                  </div>
                </div>

                {/* Collaboration Plan and Workflow */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Sparkles size={16} className="text-violet-500" />
                    Agile Collaboration Plan
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                    {recommendation.collaborationPlan}
                  </p>
                  <div className="border-t border-zinc-100 dark:border-zinc-800/60 pt-4">
                    <h4 className="text-[10px] uppercase font-bold text-zinc-400 mb-2">Your Role Integration</h4>
                    <p className="text-xs text-zinc-650 dark:text-zinc-400 leading-relaxed font-medium italic">
                      {recommendation.userRoleIntegration}
                    </p>
                  </div>
                </div>

                {/* Tabs & Role Breakdowns */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden">
                  {/* Tabs List */}
                  <div className="flex border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto scrollbar-none bg-zinc-50 dark:bg-zinc-950/40">
                    {recommendation.roles.map((role) => (
                      <button
                        key={role.name}
                        onClick={() => setActiveRoleTab(role.name)}
                        className={`flex-shrink-0 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                          activeRoleTab === role.name
                            ? "border-violet-500 text-violet-600 dark:text-violet-400 bg-white dark:bg-zinc-900"
                            : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span>{role.name}</span>
                          {role.status === "User Preferred" && (
                            <span className="text-[8px] bg-violet-500/10 text-violet-600 dark:text-violet-400 px-1 py-0.5 rounded font-extrabold uppercase border border-violet-500/15">
                              You
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Tab Panels */}
                  {activeRoleData && (
                    <div className="p-6 space-y-5 animate-in fade-in duration-100">
                      {/* Rationale header */}
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase font-extrabold tracking-widest text-zinc-400 dark:text-zinc-500">
                          {activeRoleData.status === "User Preferred" ? "User Assignment" : "Role Rationale"}
                        </span>
                        <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                          {activeRoleData.name}
                        </h4>
                        <p className="text-xs text-zinc-600 dark:text-zinc-450 leading-relaxed font-medium">
                          {activeRoleData.rationale}
                        </p>
                      </div>

                      {/* Responsibilities bullet points */}
                      <div className="space-y-2.5">
                        <span className="text-[9px] uppercase font-extrabold tracking-widest text-zinc-400 dark:text-zinc-500">
                          Core Responsibilities
                        </span>
                        <ul className="space-y-2">
                          {activeRoleData.responsibilities.map((resp, index) => (
                            <li key={index} className="flex items-start gap-2.5 text-xs text-zinc-650 dark:text-zinc-400 font-medium">
                              <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
                                <Check size={10} />
                              </span>
                              <span className="leading-relaxed">{resp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
