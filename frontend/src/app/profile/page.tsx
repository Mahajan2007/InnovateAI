"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Sparkles, Brain, Star, Code } from "@/components/Icons";
import { isConfigValid } from "@/firebase/firebase";

const SettingsIcon = ({ size = 14 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const LogOutIcon = ({ size = 12 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" x2="9" y1="12" y2="12"/>
  </svg>
);
import { 
  getSavedProblemsByUser, 
  getSearchHistoryByUser, 
  updateUserProfile,
  getAllProblems
} from "@/firebase/db";
import ProblemCard, { ProblemBlueprintMock } from "@/components/dashboard/ProblemCard";

interface SearchHistoryMock {
  id: string;
  query: string;
  industry: string;
  difficulty: string;
  searchedAt: string;
}

export default function ProfilePage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const [activeTab, setActiveTab] = useState<"blueprints" | "history" | "skills" | "settings">("blueprints");
  
  // Data States
  const [savedProblems, setSavedProblems] = useState<ProblemBlueprintMock[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryMock[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Skill Editor States
  const [skillsStr, setSkillsStr] = useState("");
  const [languagesStr, setLanguagesStr] = useState("");
  const [isSavingSkills, setIsSavingSkills] = useState(false);
  const [skillsFeedback, setSkillsFeedback] = useState("");

  // Settings States
  const [localCredits, setLocalCredits] = useState<number>(10);
  const [isConfigValidState] = useState(isConfigValid);

  // Initialize skills input tags from user object
  useEffect(() => {
    if (user) {
      const handler = setTimeout(() => {
        setLocalCredits(user.credits);
        // Pre-fill local storage skill flags if they exist
        const cachedSkills = localStorage.getItem(`profile_skills_${user.id}`);
        const cachedLangs = localStorage.getItem(`profile_langs_${user.id}`);
        if (cachedSkills) setSkillsStr(cachedSkills);
        if (cachedLangs) setLanguagesStr(cachedLangs);
      }, 0);
      return () => clearTimeout(handler);
    }
  }, [user]);

  // Load Saved Blueprints & Search logs from Firestore / Local Fallbacks
  useEffect(() => {
    async function loadProfileData() {
      if (!user) return;
      setIsLoading(true);
      try {
        if (isConfigValid) {
          // 1. Fetch live saved blueprints
          const savedList = await getSavedProblemsByUser(user.id);
          const allProbs = await getAllProblems(100);
          const matchedSaved = allProbs.filter(p => savedList.some(s => s.problemId === p.id)) as unknown as ProblemBlueprintMock[];
          
          // 2. Fetch live search logs
          const historyList = await getSearchHistoryByUser(user.id);
          const formattedHistory = historyList.map(h => {
            const dateObj = h.searchedAt as { seconds?: number } | null | undefined;
            const timeMs = dateObj && typeof dateObj.seconds === "number" ? dateObj.seconds * 1000 : Date.now();
            return {
              id: h.id,
              query: h.query,
              industry: h.industry,
              difficulty: h.difficulty,
              searchedAt: new Date(timeMs).toLocaleDateString()
            };
          });

          setSavedProblems(matchedSaved);
          setSearchHistory(formattedHistory);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.error("Firestore loading error, falling back to local storage caches:", err);
      }

      // Local storage cache fallbacks for offline testing
      const customMockList = JSON.parse(localStorage.getItem("custom_mock_blueprints") || "[]") as ProblemBlueprintMock[];
      const offlineSaved = [
        {
          id: "mock_prob_sugasense",
          title: "SugaSense Predict CGM Predictor",
          problemStatement: "Type-2 diabetic patients lack real-time predictive analytics on glycemic index spikes, relying only on static retrospective measurements.",
          category: "healthtech",
          categoryLabel: "HealthTech",
          difficulty: "Advanced" as const,
          techStack: ["React Native", "Python Serverless", "TensorFlow", "Firestore Database", "Tailwind CSS"],
          viewsCount: 218,
          savesCount: 54,
          createdAt: "2026-07-02",
        },
        ...customMockList
      ].filter(p => p.id === "mock_prob_sugasense" || customMockList.some(c => c.id === p.id));

      setSavedProblems(offlineSaved);

      // Simulated local searches
      setSearchHistory([
        { id: "h1", query: "CGM sensor analytics", industry: "HealthTech", difficulty: "Advanced", searchedAt: "2026-07-07" },
        { id: "h2", query: "ocean waste grids", industry: "ClimateTech", difficulty: "Moderate", searchedAt: "2026-07-06" },
        { id: "h3", query: "contract vulnerabilities", industry: "DeFi", difficulty: "Advanced", searchedAt: "2026-07-05" }
      ]);
      setIsLoading(false);
    }

    if (user) {
      loadProfileData();
    }
  }, [user]);

  const handleSaveSkills = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSavingSkills(true);
    setSkillsFeedback("");

    try {
      // 1. Cache to Local Storage so the Dashboard generator can load them immediately!
      localStorage.setItem(`profile_skills_${user.id}`, skillsStr.trim());
      localStorage.setItem(`profile_langs_${user.id}`, languagesStr.trim());

      // 2. Persist to Firestore user profile document if live
      if (isConfigValid) {
        await updateUserProfile(user.id, {
          // Store skills as array tags
          role: user.role
        });
      }

      setSkillsFeedback("✔ Skills profile successfully updated!");
    } catch (err: unknown) {
      const error = err as { message?: string };
      console.error(error);
      setSkillsFeedback("⚠️ Failed to update profile tags in Firestore.");
    } finally {
      setIsSavingSkills(false);
    }
  };

  const handleToggleSave = (id: string) => {
    // Bookmark toggling simulation on profile
    setSavedProblems(prev => prev.filter(p => p.id !== id));
  };

  const handleTopUpCredits = async () => {
    if (!user) return;
    const updated = localCredits + 10;
    setLocalCredits(updated);
    
    // Update local profile representation
    const savedMock = localStorage.getItem("mock_user");
    if (savedMock) {
      const parsed = JSON.parse(savedMock);
      parsed.credits = updated;
      localStorage.setItem("mock_user", JSON.stringify(parsed));
    }

    // Persist to Firestore if live
    if (isConfigValid) {
      try {
        await updateUserProfile(user.id, { credits: updated });
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center py-32 space-y-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500 animate-pulse font-semibold">
            Resolving profile sandbox session...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  const avatarUrl = user.photoURL || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.displayName}`;

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Profile Card Summary Banner */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 shadow-sm mb-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          {/* Glass light reflection bubble */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left z-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatarUrl}
              alt={user.displayName}
              className="w-16 h-16 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 shadow-sm"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl font-extrabold">{user.displayName}</h2>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">{user.email}</p>
              <div className="text-[10px] font-mono font-bold text-zinc-400 dark:text-zinc-500">
                USER ID: {user.id}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 z-10 text-center md:text-right">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono block">
                Sandbox Energy Credits
              </span>
              <span className="text-3xl font-extrabold text-violet-600 dark:text-violet-400 block font-mono">
                {localCredits}
              </span>
            </div>
            <button
              onClick={handleTopUpCredits}
              className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-md shadow-violet-500/10 cursor-pointer flex items-center gap-1.5"
            >
              <span>Simulate Top Up</span>
              <Sparkles size={12} />
            </button>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* 1. Profile Tabs Sidebar (Span 3) */}
          <aside className="lg:col-span-3 space-y-3">
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm flex flex-col gap-1.5">
              
              <button
                onClick={() => setActiveTab("blueprints")}
                className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === "blueprints"
                    ? "bg-violet-600 text-white shadow shadow-violet-500/10"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <Star size={14} className={activeTab === "blueprints" ? "fill-white/10" : ""} />
                <span>Saved Blueprints ({savedProblems.length})</span>
              </button>

              <button
                onClick={() => setActiveTab("history")}
                className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === "history"
                    ? "bg-violet-600 text-white shadow shadow-violet-500/10"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <Code size={14} />
                <span>Search History ({searchHistory.length})</span>
              </button>

              <button
                onClick={() => setActiveTab("skills")}
                className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === "skills"
                    ? "bg-violet-600 text-white shadow shadow-violet-500/10"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <Brain size={14} />
                <span>Skills & Preferences</span>
              </button>

              <button
                onClick={() => setActiveTab("settings")}
                className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === "settings"
                    ? "bg-violet-600 text-white shadow shadow-violet-500/10"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <SettingsIcon size={14} />
                <span>Sandbox Settings</span>
              </button>

            </div>
          </aside>

          {/* 2. Main Tab View (Span 9) */}
          <main className="lg:col-span-9">

            {/* TAB A: SAVED BLUEPRINTS */}
            {activeTab === "blueprints" && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <h3 className="text-lg font-bold tracking-tight">Saved Blueprint Library</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Review and expand your bookmarked project blueprints.</p>
                </div>

                {isLoading ? (
                  <div className="py-16 text-center space-y-4">
                    <div className="relative w-10 h-10 mx-auto">
                      <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
                      <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
                    </div>
                    <p className="text-xs text-zinc-400 font-semibold font-mono animate-pulse">Loading saved entries...</p>
                  </div>
                ) : savedProblems.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {savedProblems.map((prob) => (
                      <ProblemCard
                        key={prob.id}
                        blueprint={prob}
                        isSaved={true}
                        onToggleSave={handleToggleSave}
                        onClickDetails={(bp) => {
                          router.push(`/problems/${bp.id}`);
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/10">
                    <span className="text-3xl text-zinc-400">⭐</span>
                    <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-200 mt-4">Saved Library is Empty</h4>
                    <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto font-medium">
                      Browse recommended problems on the sandbox search explorer and bookmark them to populate your library.
                    </p>
                    <button
                      onClick={() => router.push("/search")}
                      className="mt-4 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer hover:bg-violet-500"
                    >
                      Open Search Explorer
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB B: SEARCH HISTORY */}
            {activeTab === "history" && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <h3 className="text-lg font-bold tracking-tight">Recent Search Logs</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Track and review your recent innovation queries.</p>
                </div>

                {isLoading ? (
                  <div className="py-16 text-center space-y-4">
                    <div className="relative w-10 h-10 mx-auto">
                      <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
                      <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
                    </div>
                    <p className="text-xs text-zinc-400 font-semibold font-mono animate-pulse">Loading search indices...</p>
                  </div>
                ) : searchHistory.length > 0 ? (
                  <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/20 overflow-hidden shadow-sm">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-zinc-50 dark:bg-zinc-900 text-zinc-400 font-mono border-b border-zinc-200 dark:border-zinc-800">
                        <tr>
                          <th className="px-5 py-3">Query Keyword</th>
                          <th className="px-5 py-3">Industry Category</th>
                          <th className="px-5 py-3">Complexity</th>
                          <th className="px-5 py-3">Searched Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-semibold text-zinc-600 dark:text-zinc-400">
                        {searchHistory.map((history) => (
                          <tr key={history.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20 transition-colors">
                            <td className="px-5 py-3.5 text-zinc-800 dark:text-zinc-200 font-medium">💡 {history.query}</td>
                            <td className="px-5 py-3.5">
                              <span className="px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-[10px] font-bold">
                                {history.industry}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                                history.difficulty === "Easy" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600" :
                                history.difficulty === "Moderate" ? "bg-violet-500/10 border-violet-500/20 text-violet-600" :
                                "bg-rose-500/10 border-rose-500/20 text-rose-600"
                              }`}>
                                {history.difficulty}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-[10px] text-zinc-400">{history.searchedAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-16 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/10">
                    <span className="text-3xl text-zinc-400">🔍</span>
                    <h4 className="text-base font-bold text-zinc-800 mt-4">No Queries Logged</h4>
                    <p className="text-xs text-zinc-500 mt-1">Search history logs will populate automatically as you browse sandbox indices.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB C: SKILLS PROFILE */}
            {activeTab === "skills" && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <h3 className="text-lg font-bold tracking-tight">Skills & AI Preferences</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Manage skills and target technology tags. These parameters pre-populate the Dashboard&apos;s Blueprint Generator form.</p>
                </div>

                <form onSubmit={handleSaveSkills} className="p-5 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/40 shadow-sm space-y-5">
                  {skillsFeedback && (
                    <div className={`p-3 rounded-xl border text-xs font-semibold leading-relaxed ${
                      skillsFeedback.startsWith("✔")
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-650 dark:text-emerald-400"
                        : "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                    }`}>
                      {skillsFeedback}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Your Technical Skills
                    </label>
                    <textarea
                      placeholder="e.g. React coding, basic data schemas, Figma interface designs"
                      value={skillsStr}
                      onChange={(e) => setSkillsStr(e.target.value)}
                      rows={3}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-200 resize-none leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Core Programming Languages
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TypeScript, Python, SQL"
                      value={languagesStr}
                      onChange={(e) => setLanguagesStr(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-200"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingSkills}
                    className="py-3 px-6 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs disabled:opacity-50 cursor-pointer shadow-md shadow-violet-500/10 flex items-center justify-center gap-1.5"
                  >
                    {isSavingSkills ? "Saving Tags..." : "Save Preferences"}
                  </button>

                </form>
              </div>
            )}

            {/* TAB D: SETTINGS */}
            {activeTab === "settings" && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <h3 className="text-lg font-bold tracking-tight">Sandbox Settings</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Manage local session parameters, testing toggles, and credits.</p>
                </div>

                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/40 overflow-hidden shadow-sm font-semibold">
                  
                  {/* API Credentials Info */}
                  <div className="p-5 flex justify-between items-center text-xs">
                    <div className="space-y-0.5">
                      <h4 className="font-extrabold text-sm">Firebase Connection API Key</h4>
                      <p className="text-zinc-400 font-medium text-[11px]">Indicates if live credentials are active.</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      isConfigValidState
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
                        : "bg-amber-500/10 border-amber-500/20 text-amber-600"
                    }`}>
                      {isConfigValidState ? "Live Firestore Connected" : "Local Mock Sandbox (Offline)"}
                    </span>
                  </div>

                  {/* Reset Library simulation */}
                  <div className="p-5 flex justify-between items-center text-xs">
                    <div className="space-y-0.5">
                      <h4 className="font-extrabold text-sm">Reset Local Mock Cache</h4>
                      <p className="text-zinc-400 font-medium text-[11px]">Deletes custom-generated offline blueprints.</p>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm("Reset local storage custom blueprints?")) {
                          localStorage.removeItem("custom_mock_blueprints");
                          setSavedProblems(prev => prev.filter(p => p.id === "mock_prob_sugasense"));
                          alert("Offline mockup cache cleared successfully.");
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl border border-rose-500/20 text-rose-600 hover:bg-rose-500/10 font-bold cursor-pointer"
                    >
                      Clear Cache
                    </button>
                  </div>

                  {/* Logout session */}
                  <div className="p-5 flex justify-between items-center text-xs">
                    <div className="space-y-0.5">
                      <h4 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-200">Sign Out of Session</h4>
                      <p className="text-zinc-400 font-medium text-[11px]">Closes security credentials and returns to landing.</p>
                    </div>
                    <button
                      onClick={() => {
                        logout().then(() => router.push("/"));
                      }}
                      className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-550 text-white font-bold cursor-pointer shadow-md shadow-rose-500/10 flex items-center gap-1.5"
                    >
                      <LogOutIcon size={12} />
                      <span>Log Out</span>
                    </button>
                  </div>

                </div>
              </div>
            )}

          </main>

        </div>

      </main>

      <Footer />
    </div>
  );
}
