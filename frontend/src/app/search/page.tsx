"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProblemCard, { ProblemBlueprintMock } from "@/components/dashboard/ProblemCard";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db, isConfigValid } from "@/firebase/firebase";
import { Lightbulb, Code, Rocket, Star } from "@/components/Icons";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { saveProblem, unsaveProblem, getSavedProblemsByUser } from "@/firebase/db";

// Local dataset fallback to guarantee working behavior out of the box
const LOCAL_BLUEPRINTS: ProblemBlueprintMock[] = [
  {
    id: "mock_prob_aquashield",
    title: "AquaShield AI Sensor Mesh",
    problemStatement: "Small-scale coastal fisheries struggle to monitor water quality shifts and ocean micro-plastics, leading to ecosystem degradation and high-loss yield cycles.",
    category: "climatetech",
    categoryLabel: "ClimateTech",
    difficulty: "Moderate",
    techStack: ["Next.js", "FastAPI", "PyTorch", "InfluxDB (Time Series)", "Tailwind CSS"],
    sdgGoals: ["Goal 14: Life Below Water", "Goal 13: Climate Action"],
    viewsCount: 142,
    savesCount: 38,
    createdAt: "2026-07-01",
  },
  {
    id: "mock_prob_sugasense",
    title: "SugaSense Predict CGM Predictor",
    problemStatement: "Type-2 diabetic patients lack real-time predictive analytics on glycemic index spikes, relying only on static retrospective measurements.",
    category: "healthtech",
    categoryLabel: "HealthTech",
    difficulty: "Advanced",
    techStack: ["React Native", "Python Serverless", "TensorFlow", "Firestore Database", "Tailwind CSS"],
    sdgGoals: ["Goal 3: Good Health & Well-being"],
    viewsCount: 218,
    savesCount: 54,
    createdAt: "2026-07-02",
  },
  {
    id: "mock_prob_lexilearn",
    title: "LexiLearn Gaze Adapter",
    problemStatement: "Dyslexic elementary students experience reading exclusion due to generic public school curricula that lack personalized visual text alignment.",
    category: "edtech",
    categoryLabel: "EdTech",
    difficulty: "Moderate",
    techStack: ["Next.js", "NestJS", "HuggingFace Transformers", "PostgreSQL", "Tailwind CSS"],
    sdgGoals: ["Goal 4: Quality Education"],
    viewsCount: 95,
    savesCount: 22,
    createdAt: "2026-07-04",
  },
  {
    id: "mock_prob_securechain",
    title: "SecureChain Vault Scanner",
    problemStatement: "Decentralized finance (DeFi) users suffer frequent losses due to phishing smart contracts that masquerade as verified protocols.",
    category: "defi",
    categoryLabel: "DeFi & Web3",
    difficulty: "Advanced",
    techStack: ["Chrome Extension SDK", "Rust API", "Solidity (Slither)", "Vector Database"],
    sdgGoals: ["Goal 9: Industry & Innovation"],
    viewsCount: 312,
    savesCount: 89,
    createdAt: "2026-07-05",
  },
  {
    id: "mock_prob_ecogrid",
    title: "EcoGrid Transmission Optimizer",
    problemStatement: "Industrial energy management systems suffer from high grid transmission waste, lacking real-time load adaptation engines.",
    category: "climatetech",
    categoryLabel: "ClimateTech",
    difficulty: "Advanced",
    techStack: ["Python", "Docker", "PyTorch (RL)", "Redis", "Grafana"],
    sdgGoals: ["Goal 7: Affordable & Clean Energy", "Goal 13: Climate Action"],
    viewsCount: 78,
    savesCount: 15,
    createdAt: "2026-07-06",
  },
  {
    id: "mock_prob_pulsesync",
    title: "PulseSync Cardio Companion",
    problemStatement: "Cardio rehabilitation patients struggle to sync active exercise sessions with doctors, leading to inconsistent telemetry logs.",
    category: "healthtech",
    categoryLabel: "HealthTech",
    difficulty: "Easy",
    techStack: ["React Native", "Firebase Auth", "SQLite", "Node.js API"],
    sdgGoals: ["Goal 3: Good Health & Well-being"],
    viewsCount: 65,
    savesCount: 11,
    createdAt: "2026-07-06",
  },
  {
    id: "mock_prob_syllablespark",
    title: "SyllableSpark AI Trainer",
    problemStatement: "Elementary learners struggle to parse phonetic sounds in self-paced environments, leading to speech lag milestones.",
    category: "edtech",
    categoryLabel: "EdTech",
    difficulty: "Easy",
    techStack: ["React", "FastAPI", "Python", "Tailwind CSS"],
    sdgGoals: ["Goal 4: Quality Education"],
    viewsCount: 42,
    savesCount: 8,
    createdAt: "2026-07-07",
  },
  {
    id: "mock_prob_oceanglow",
    title: "OceanGlow Coral Tracker",
    problemStatement: "Marine biologists lack low-cost edge sensors to map coral bleaching shifts across shallow coastal reef beds.",
    category: "climatetech",
    categoryLabel: "ClimateTech",
    difficulty: "Easy",
    techStack: ["RaspberryPi", "Python", "OpenCV", "SQLite"],
    sdgGoals: ["Goal 14: Life Below Water"],
    viewsCount: 53,
    savesCount: 19,
    createdAt: "2026-07-07",
  }
];

const INDUSTRIES = [
  { id: "all", label: "All Industries" },
  { id: "climatetech", label: "ClimateTech" },
  { id: "healthtech", label: "HealthTech" },
  { id: "edtech", label: "EdTech" },
  { id: "defi", label: "DeFi & Web3" }
];

const TECHS = [
  "Next.js", "React Native", "FastAPI", "NestJS", "PyTorch", "TensorFlow", "Rust", "Solidity", "SQLite", "PostgreSQL", "Chrome Extension SDK"
];

const SDGS = [
  "Goal 3: Good Health & Well-being",
  "Goal 4: Quality Education",
  "Goal 7: Affordable & Clean Energy",
  "Goal 9: Industry & Innovation",
  "Goal 13: Climate Action",
  "Goal 14: Life Below Water"
];

const PAGE_SIZE = 4;

export default function ProblemSearch() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [user, loading, router]);

  const [problems, setProblems] = useState<ProblemBlueprintMock[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>(["mock_prob_sugasense"]);

  // Advanced Filters State
  const [keyword, setKeyword] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [selectedSdg, setSelectedSdg] = useState<string>("All");
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Derived auto-complete suggestion state
  const suggestions = keyword.trim()
    ? problems
        .filter(p => p.title.toLowerCase().includes(keyword.toLowerCase()))
        .map(p => p.title)
        .slice(0, 5)
    : [];
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Selected Detail Modal State
  const [selectedBlueprint, setSelectedBlueprint] = useState<ProblemBlueprintMock | null>(null);

  // 1. Fetch from Firestore (fallback to local if empty/configured wrong)
  useEffect(() => {
    async function fetchFromFirestore() {
      setIsLoading(true);
      try {
        if (isConfigValid) {
          const colRef = collection(db, "problems");
          const q = query(colRef, orderBy("createdAt", "desc"));
          const snap = await getDocs(q);
          const docs = snap.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              ...data,
              // Map categoryLabel for safety
              categoryLabel: INDUSTRIES.find(ind => ind.id === data.category)?.label || "AI Project",
            } as unknown as ProblemBlueprintMock;
          });

          if (docs.length > 0) {
            setProblems(docs);
            setIsLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Firestore read error, falling back to local dataset:", err);
      }
      setProblems(LOCAL_BLUEPRINTS);
      setIsLoading(false);
    }
    fetchFromFirestore();
  }, []);

  // Fetch user bookmarks from Firestore on load
  useEffect(() => {
    async function fetchBookmarks() {
      if (isConfigValid && user) {
        try {
          const savedList = await getSavedProblemsByUser(user.id);
          setSavedIds(savedList.map(item => item.problemId));
        } catch (err) {
          console.error("Failed to load saved bookmarks from Firestore:", err);
        }
      }
    }
    fetchBookmarks();
  }, [user]);

  // 2. Reset pagination when filters update (using deferred timeout frame to avoid cascading render warning)
  useEffect(() => {
    const handler = setTimeout(() => {
      setCurrentPage(1);
    }, 0);
    return () => clearTimeout(handler);
  }, [keyword, activeCategory, selectedDifficulty, selectedTechs, selectedSdg]);

  // Handle Save / Bookmark persistence
  const handleToggleSave = async (id: string) => {
    const isCurrentlySaved = savedIds.includes(id);

    // Optimistic UI updates
    if (isCurrentlySaved) {
      setSavedIds(prev => prev.filter(item => item !== id));
      setProblems(prev => prev.map(p => p.id === id ? { ...p, savesCount: Math.max(0, p.savesCount - 1) } : p));
    } else {
      setSavedIds(prev => [...prev, id]);
      setProblems(prev => prev.map(p => p.id === id ? { ...p, savesCount: p.savesCount + 1 } : p));
    }

    // Persist to Firestore if config valid
    if (isConfigValid && user) {
      try {
        if (isCurrentlySaved) {
          const savedList = await getSavedProblemsByUser(user.id);
          const record = savedList.find(r => r.problemId === id);
          if (record) {
            await unsaveProblem(record.id, id);
          }
        } else {
          await saveProblem(user.id, id);
        }
      } catch (err) {
        console.error("Failed to sync bookmark toggle in Firestore:", err);
        // Rollback state on exception
        if (isCurrentlySaved) {
          setSavedIds(prev => [...prev, id]);
          setProblems(prev => prev.map(p => p.id === id ? { ...p, savesCount: p.savesCount + 1 } : p));
        } else {
          setSavedIds(prev => prev.filter(item => item !== id));
          setProblems(prev => prev.map(p => p.id === id ? { ...p, savesCount: Math.max(0, p.savesCount - 1) } : p));
        }
      }
    }
  };

  // Toggle technology tags selection
  const handleToggleTech = (tech: string) => {
    if (selectedTechs.includes(tech)) {
      setSelectedTechs(selectedTechs.filter(t => t !== tech));
    } else {
      setSelectedTechs([...selectedTechs, tech]);
    }
  };

  // Filter application
  const filteredProblems = problems.filter(prob => {
    // A. Keyword Match (matches title, description, or stack)
    if (keyword.trim()) {
      const query = keyword.toLowerCase();
      const matchesTitle = prob.title.toLowerCase().includes(query);
      const matchesProblem = prob.problemStatement.toLowerCase().includes(query);
      const matchesTech = prob.techStack.some(t => t.toLowerCase().includes(query));
      if (!matchesTitle && !matchesProblem && !matchesTech) return false;
    }

    // B. Industry category match
    if (activeCategory !== "all" && prob.category !== activeCategory) return false;

    // C. Difficulty match
    if (selectedDifficulty !== "All" && prob.difficulty !== selectedDifficulty) return false;

    // D. Selected Technologies match (blueprint must contain ALL selected techs)
    if (selectedTechs.length > 0) {
      const hasAllTechs = selectedTechs.every(tech => prob.techStack.includes(tech));
      if (!hasAllTechs) return false;
    }

    // E. SDG goal match
    if (selectedSdg !== "All") {
      if (!prob.sdgGoals || !prob.sdgGoals.includes(selectedSdg)) return false;
    }

    return true;
  });

  // Pagination indexing
  const totalItems = filteredProblems.length;
  const totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedProblems = filteredProblems.slice(startIndex, startIndex + PAGE_SIZE);

  if (loading || !user) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center py-32 space-y-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500 animate-pulse font-semibold">
            Resolving sandbox search session...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Page Title */}
        <div className="space-y-2 mb-8 text-center sm:text-left">
          <h2 className="text-3xl font-extrabold tracking-tight">Search Innovation Sandbox</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
            Browse through hundreds of AI-structured blueprints, search by Sustainable Goals, stack capabilities, or difficulty layers.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* 1. FILTER SIDEBAR (Span 3) */}
          <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-6">
              
              <div className="flex justify-between items-center pb-2 border-b border-zinc-200 dark:border-zinc-800/80">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                  Query Filters
                </h3>
                <button
                  onClick={() => {
                    setKeyword("");
                    setActiveCategory("all");
                    setSelectedDifficulty("All");
                    setSelectedTechs([]);
                    setSelectedSdg("All");
                  }}
                  className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  Reset All
                </button>
              </div>

              {/* A. Domain/Industry Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Target Domain
                </label>
                <select
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none cursor-pointer"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind.id} value={ind.id}>{ind.label}</option>
                  ))}
                </select>
              </div>

              {/* B. SDG Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  SDG Impact Goals
                </label>
                <select
                  value={selectedSdg}
                  onChange={(e) => setSelectedSdg(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none cursor-pointer"
                >
                  <option value="All">All Impact Goals</option>
                  {SDGS.map((sdg) => (
                    <option key={sdg} value={sdg}>{sdg.split(":")[0]}</option>
                  ))}
                </select>
              </div>

              {/* C. Difficulty Filter */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Blueprint Difficulty
                </label>
                <div className="flex flex-col gap-2">
                  {["All", "Easy", "Moderate", "Advanced"].map((level) => (
                    <label key={level} className="flex items-center gap-2.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="radio"
                        name="difficulty"
                        value={level}
                        checked={selectedDifficulty === level}
                        onChange={() => setSelectedDifficulty(level)}
                        className="w-4 h-4 text-violet-600 focus:ring-violet-500 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                      />
                      <span>{level === "All" ? "All Levels" : level}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* E. Technology Stack Filter */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Target Tech Stacks
                </label>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                  {TECHS.map((tech) => (
                    <label key={tech} className="flex items-center gap-2.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTechs.includes(tech)}
                        onChange={() => handleToggleTech(tech)}
                        className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                      />
                      <span>{tech}</span>
                    </label>
                  ))}
                </div>
              </div>

            </div>
          </aside>

          {/* 2. RESULTS FEED PANEL (Span 9) */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* Keyword Search Input + Autocomplete Suggestions */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search problem statement headlines or technologies..."
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all shadow-sm"
              />
              
              {/* Autocomplete Suggestions Panel */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-13 left-0 right-0 z-20 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl overflow-hidden animate-in fade-in duration-100">
                  {suggestions.map((title) => (
                    <button
                      key={title}
                      onClick={() => {
                        setKeyword(title);
                        setShowSuggestions(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs sm:text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                    >
                      💡 {title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Results Count & Active tags summary */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 font-mono">
                FOUND {totalItems} BLUEPRINT{totalItems !== 1 ? "S" : ""}
              </span>

              {/* Active Filter Tags */}
              <div className="flex flex-wrap gap-1.5 justify-end">
                {activeCategory !== "all" && (
                  <span className="px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-[10px] font-bold flex items-center gap-1">
                    {INDUSTRIES.find(i => i.id === activeCategory)?.label}
                    <button onClick={() => setActiveCategory("all")} className="hover:text-red-500 font-bold">✕</button>
                  </span>
                )}
                {selectedSdg !== "All" && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1">
                    {selectedSdg.split(":")[0]}
                    <button onClick={() => setSelectedSdg("All")} className="hover:text-red-500 font-bold">✕</button>
                  </span>
                )}
                {selectedDifficulty !== "All" && (
                  <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-[10px] font-bold flex items-center gap-1">
                    {selectedDifficulty}
                    <button onClick={() => setSelectedDifficulty("All")} className="hover:text-red-500 font-bold">✕</button>
                  </span>
                )}
                {selectedTechs.map(tech => (
                  <span key={tech} className="px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700 text-[10px] font-bold flex items-center gap-1">
                    {tech}
                    <button onClick={() => handleToggleTech(tech)} className="hover:text-red-500 font-bold">✕</button>
                  </span>
                ))}
              </div>
            </div>

            {/* Results Grid / Loading spinner */}
            {isLoading ? (
              <div className="py-24 text-center space-y-4">
                <div className="relative w-12 h-12 mx-auto">
                  <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
                </div>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold font-mono animate-pulse">
                  Querying Firestore blueprint indices...
                </p>
              </div>
            ) : paginatedProblems.length > 0 ? (
              <div className="space-y-8">
                {/* 2x2 Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {paginatedProblems.map((prob) => (
                    <ProblemCard
                      key={prob.id}
                      blueprint={prob}
                      isSaved={savedIds.includes(prob.id)}
                      onToggleSave={handleToggleSave}
                      onClickDetails={(bp) => {
                        // Forward to detailed dynamic page route
                        router.push(`/problems/${bp.id}`);
                      }}
                    />
                  ))}
                </div>

                {/* PAGINATION CONTROLS */}
                {totalPages > 1 && (
                  <div className="pt-4 flex items-center justify-center gap-4 border-t border-zinc-200 dark:border-zinc-900/60">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 disabled:opacity-50 text-xs font-bold transition-all shadow-sm cursor-pointer enabled:hover:bg-zinc-50 dark:enabled:hover:bg-zinc-800"
                    >
                      ← Previous
                    </button>
                    <span className="text-xs font-bold font-mono text-zinc-500 dark:text-zinc-400">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 disabled:opacity-50 text-xs font-bold transition-all shadow-sm cursor-pointer enabled:hover:bg-zinc-50 dark:enabled:hover:bg-zinc-800"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-20 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/10">
                <span className="text-3xl text-zinc-400">🔍</span>
                <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                  No matching blueprints found
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto font-medium">
                  We couldn&apos;t locate any records matching your custom filter configuration. Try resetting parameters to broaden the search scope.
                </p>
              </div>
            )}

          </div>

        </div>
      </main>

      <Footer />

      {/* ============================================================================
         A. BLUEPRINT DETAIL VIEW MODAL
         ========================================================================== */}
      {selectedBlueprint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[85vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
                  {selectedBlueprint.categoryLabel}
                </span>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                  {selectedBlueprint.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBlueprint(null)}
                className="p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Problem card */}
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200/60 dark:border-zinc-800/80 space-y-1">
              <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Lightbulb size={12} className="text-amber-500" />
                Problem Statement
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                {selectedBlueprint.problemStatement}
              </p>
            </div>

            {/* SDG Goals card */}
            {selectedBlueprint.sdgGoals && selectedBlueprint.sdgGoals.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Star size={12} className="text-emerald-500" />
                  SDG Impact Target
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedBlueprint.sdgGoals.map((sdg) => (
                    <span
                      key={sdg}
                      className="px-2.5 py-1 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-bold"
                    >
                      {sdg}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tech stack tags */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Code size={12} className="text-indigo-500" />
                Recommended Stack
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedBlueprint.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-bold text-zinc-600 dark:text-zinc-400 font-mono"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Roadmap Milestones */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Rocket size={12} className="text-rose-500" />
                Development Roadmap Sprints
              </h4>
              <div className="space-y-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold font-mono">1</span>
                  <div>
                    <h5 className="font-bold text-zinc-800 dark:text-zinc-200">Sprint 1: Repository Setup</h5>
                    <p className="text-[11px] text-zinc-500">Configure environments, initialize typescript frameworks, install dependencies.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold font-mono">2</span>
                  <div>
                    <h5 className="font-bold text-zinc-800 dark:text-zinc-200">Sprint 2: Core Algorithm Integrations</h5>
                    <p className="text-[11px] text-zinc-500">Deploy server API routes, bind Gemini prompts, formulate JSON schemas.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold font-mono">3</span>
                  <div>
                    <h5 className="font-bold text-zinc-800 dark:text-zinc-200">Sprint 3: UI Dashboard assembly</h5>
                    <p className="text-[11px] text-zinc-500">Format visual cards, add modal details, configure charts.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex justify-between items-center">
              <button
                onClick={() => handleToggleSave(selectedBlueprint.id)}
                className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  savedIds.includes(selectedBlueprint.id)
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                    : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                }`}
              >
                <Star size={14} className={savedIds.includes(selectedBlueprint.id) ? "fill-amber-500" : ""} />
                {savedIds.includes(selectedBlueprint.id) ? "Saved to Library" : "Save Blueprint"}
              </button>
              <button
                onClick={() => setSelectedBlueprint(null)}
                className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-all cursor-pointer"
              >
                Close details
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
