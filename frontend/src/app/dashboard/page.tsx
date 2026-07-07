"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WelcomeCard from "@/components/dashboard/WelcomeCard";
import UserProfileCard from "@/components/dashboard/UserProfileCard";
import ProblemCard, { ProblemBlueprintMock } from "@/components/dashboard/ProblemCard";
import DomainCard from "@/components/dashboard/DomainCard";
import AIMentorCard from "@/components/dashboard/AIMentorCard";
import { Sparkles, Lightbulb, Code, Rocket, Star } from "@/components/Icons";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { isConfigValid } from "@/firebase/firebase";
import { createProblemBlueprint, saveProblem, unsaveProblem, getSavedProblemsByUser } from "@/firebase/db";

// Full collection of mock problem blueprints for seeding the dashboard UI
const ALL_MOCK_PROBLEMS: ProblemBlueprintMock[] = [
  {
    id: "mock_prob_aquashield",
    title: "AquaShield AI Sensor Mesh",
    problemStatement: "Small-scale coastal fisheries struggle to monitor water quality shifts and ocean micro-plastics, leading to ecosystem degradation and high-loss yield cycles.",
    category: "climatetech",
    categoryLabel: "ClimateTech",
    difficulty: "Moderate",
    techStack: ["Next.js", "FastAPI", "PyTorch", "InfluxDB (Time Series)", "Tailwind CSS"],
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
    viewsCount: 65,
    savesCount: 11,
    createdAt: "2026-07-06",
  },
];

const DOMAINS = [
  { id: "climatetech", name: "ClimateTech", count: 2, desc: "Sustain & grid monitors", gradient: "from-emerald-500 to-teal-600", icon: "Leaf" },
  { id: "healthtech", name: "HealthTech", count: 2, desc: "Bio-telemetry & ECG prediction", gradient: "from-rose-500 to-orange-500", icon: "Activity" },
  { id: "edtech", name: "EdTech", count: 1, desc: "Access adaptive interfaces", gradient: "from-blue-500 to-indigo-500", icon: "BookOpen" },
  { id: "defi", name: "DeFi & Web3", count: 1, desc: "AST scanners & transaction safety", gradient: "from-violet-500 to-purple-600", icon: "Shield" },
];

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const [problems, setProblems] = useState<ProblemBlueprintMock[]>(ALL_MOCK_PROBLEMS);
  const [savedIds, setSavedIds] = useState<string[]>(["mock_prob_sugasense"]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "saved">("all");
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "CGM sensor",
    "water tracking",
    "AST compiler",
  ]);

  // Selected blueprint detail modal state
  const [selectedBlueprint, setSelectedBlueprint] = useState<ProblemBlueprintMock | null>(null);
  
  // Custom new blueprint generator modal state
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [generatorGoal, setGeneratorGoal] = useState("");
  const [generatorSkills, setGeneratorSkills] = useState("");
  const [generatorLanguages, setGeneratorLanguages] = useState("");
  const [generatorTeamSize, setGeneratorTeamSize] = useState("1");
  const [generatorDuration, setGeneratorDuration] = useState("48 hours");
  const [generatorBudget, setGeneratorBudget] = useState("$0 (Free Tiers)");
  const [generatorIndustry, setGeneratorIndustry] = useState("ClimateTech");
  const [generatorDifficulty, setGeneratorDifficulty] = useState("Moderate");
  const [generatorError, setGeneratorError] = useState("");
  const [generatingState, setGeneratingState] = useState<"idle" | "loading" | "complete">("idle");
  const [newlyCreatedBlueprint, setNewlyCreatedBlueprint] = useState<ProblemBlueprintMock | null>(null);

  // Sync and manage credits & profile skills cache locally
  const [localCredits, setLocalCredits] = useState<number | null>(null);
  useEffect(() => {
    if (user) {
      const handler = setTimeout(() => {
        if (localCredits === null) {
          setLocalCredits(user.credits);
        }
        // Pre-fill generator inputs from profile page preferences
        const cachedSkills = localStorage.getItem(`profile_skills_${user.id}`);
        const cachedLangs = localStorage.getItem(`profile_langs_${user.id}`);
        if (cachedSkills) setGeneratorSkills(cachedSkills);
        if (cachedLangs) setGeneratorLanguages(cachedLangs);
      }, 0);
      return () => clearTimeout(handler);
    }
  }, [user, localCredits]);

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

  // Toggle saving blueprints persistence
  const handleToggleSave = async (id: string) => {
    const isCurrentlySaved = savedIds.includes(id);

    // Optimistic UI updates
    if (isCurrentlySaved) {
      setSavedIds(prev => prev.filter((item) => item !== id));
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
          setSavedIds(prev => prev.filter((item) => item !== id));
          setProblems(prev => prev.map(p => p.id === id ? { ...p, savesCount: Math.max(0, p.savesCount - 1) } : p));
        }
      }
    }
  };

  // Add search query
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && !recentSearches.includes(searchQuery.trim())) {
      setRecentSearches([searchQuery.trim(), ...recentSearches.slice(0, 4)]);
    }
  };

  // Click direct searches
  const handleRecentSearchClick = (keyword: string) => {
    setSearchQuery(keyword);
  };

  // Handle credits refresh
  const handleRefreshCredits = () => {
    if (localCredits !== null) {
      setLocalCredits(localCredits + 5);
    }
  };

  // Create new blueprint calling live Gemini API route
  const handleGenerateBlueprintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generatorGoal.trim()) {
      setGeneratorError("Please fill in your project goal.");
      return;
    }
    if (localCredits !== null && localCredits <= 0) {
      setGeneratorError("Out of credits! Please click the profile Top Up button.");
      return;
    }

    setGeneratingState("loading");
    setGeneratorError("");

    try {
      const response = await fetch("/api/generate-blueprint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectGoal: generatorGoal,
          skills: generatorSkills,
          languages: generatorLanguages,
          teamSize: Number(generatorTeamSize),
          duration: generatorDuration,
          budget: generatorBudget,
          domain: generatorIndustry,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate AI blueprint.");
      }

      const newBlue = await response.json();

      let blueprintId = `custom_mock_gen_${Date.now()}`;
      if (isConfigValid) {
        try {
          blueprintId = await createProblemBlueprint({
            title: newBlue.title,
            problemStatement: newBlue.problemStatement,
            category: newBlue.category,
            difficulty: newBlue.difficulty,
            systemArchitecture: newBlue.systemArchitecture,
            databaseDesign: newBlue.databaseDesign,
            apis: newBlue.apis,
            techStack: newBlue.techStack,
            targetAudience: newBlue.problemStatement,
            aiSolution: newBlue.proposedSolution,
            keyFeatures: newBlue.features,
            monetization: [newBlue.startupPotential],
            milestones: newBlue.developmentRoadmap.map((m: { task: string; phase: string }, idx: number) => ({
              id: `m-${idx}-${Date.now()}`,
              task: m.task,
              phase: m.phase
            })),
            sdgGoals: newBlue.sdgGoals,
            currentSolutions: newBlue.existingSolutions,
            creatorId: user?.id || "guest"
          });
        } catch (dbErr) {
          console.error("Firestore save error, falling back to local:", dbErr);
        }
      }

      // Format details blueprint layout for details dynamic route compatibility
      const detailsBlueprint = {
        id: blueprintId,
        title: newBlue.title,
        problemStatement: newBlue.problemStatement,
        category: newBlue.category,
        categoryLabel: newBlue.categoryLabel,
        targetAudience: newBlue.problemStatement,
        aiSolution: newBlue.proposedSolution,
        techStack: newBlue.techStack,
        keyFeatures: newBlue.features,
        monetization: [newBlue.startupPotential],
        milestones: newBlue.developmentRoadmap.map((m: { task: string; phase: string }, idx: number) => ({
          id: `m-${idx}`,
          task: m.task,
          phase: m.phase
        })),
        difficulty: newBlue.difficulty,
        systemArchitecture: newBlue.systemArchitecture,
        databaseDesign: newBlue.databaseDesign,
        apis: newBlue.apis,
        sdgGoals: newBlue.sdgGoals,
        currentSolutions: newBlue.existingSolutions,
        viewsCount: 1,
        savesCount: 0,
        creatorId: user?.id || "guest",
        createdAt: new Date().toISOString().split("T")[0],
      };

      // Save custom blueprints to local storage so they work on details route page load!
      const customMockList = JSON.parse(localStorage.getItem("custom_mock_blueprints") || "[]");
      customMockList.push(detailsBlueprint);
      localStorage.setItem("custom_mock_blueprints", JSON.stringify(customMockList));

      // Append to active feed
      const formattedFeedBlueprint = {
        id: blueprintId,
        title: newBlue.title,
        problemStatement: newBlue.problemStatement,
        category: newBlue.category,
        categoryLabel: newBlue.categoryLabel,
        difficulty: newBlue.difficulty,
        techStack: newBlue.techStack,
        sdgGoals: newBlue.sdgGoals,
        currentSolutions: newBlue.existingSolutions,
        viewsCount: 1,
        savesCount: 0,
        createdAt: new Date().toISOString().split("T")[0],
      };

      setProblems(prev => [formattedFeedBlueprint, ...prev]);

      if (localCredits !== null) {
        setLocalCredits(localCredits - 1);
      }
      setNewlyCreatedBlueprint(formattedFeedBlueprint);
      setGeneratingState("complete");
    } catch (err: unknown) {
      const error = err as { message?: string };
      console.error(error);
      setGeneratorError(error.message || "Failed to contact Gemini API. Please review configurations.");
      setGeneratingState("idle");
    }
  };

  const handleCloseGenerator = () => {
    setShowGeneratorModal(false);
    setGeneratingState("idle");
    setNewlyCreatedBlueprint(null);
    setGeneratorGoal("");
    setGeneratorSkills("");
    setGeneratorLanguages("");
    setGeneratorTeamSize("1");
    setGeneratorDuration("48 hours");
    setGeneratorBudget("$0 (Free Tiers)");
    setGeneratorError("");
  };

  // Filtering criteria
  const filteredProblems = problems.filter((prob) => {
    // 1. Tab criteria (saved vs all)
    if (activeTab === "saved" && !savedIds.includes(prob.id)) return false;
    
    // 2. Category criteria
    if (activeCategory && prob.category !== activeCategory) return false;
    
    // 3. Search text criteria
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const titleMatches = prob.title.toLowerCase().includes(query);
      const textMatches = prob.problemStatement.toLowerCase().includes(query);
      const techMatches = prob.techStack.some((t) => t.toLowerCase().includes(query));
      return titleMatches || textMatches || techMatches;
    }

    return true;
  });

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
            Resolving secure dashboard session...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  // Bind local credits overlay to the context object structure
  const displayUser = {
    ...user,
    credits: localCredits !== null ? localCredits : user.credits
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: Welcome, Searches, Domains, Blueprints list (Span 8) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Welcome Greeting */}
            <WelcomeCard
              displayName={displayUser.displayName}
              savedCount={savedIds.length}
              onGenerateClick={() => setShowGeneratorModal(true)}
            />

            {/* Trending Domains selector */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                  Trending Domains
                </h3>
                {activeCategory && (
                  <button
                    onClick={() => setActiveCategory(null)}
                    className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {DOMAINS.map((domain) => (
                  <DomainCard
                    key={domain.id}
                    id={domain.id}
                    name={domain.name}
                    description={domain.desc}
                    blueprintCount={domain.count}
                    gradient={domain.gradient}
                    iconName={domain.icon}
                    isActive={activeCategory === domain.id}
                    onClick={() => setActiveCategory(activeCategory === domain.id ? null : domain.id)}
                  />
                ))}
              </div>
            </div>

            {/* Search and Tabs Controller */}
            <div className="space-y-4">
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Search problem statements, tech stacks, or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-grow px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all shadow-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="px-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs font-bold text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm transition-colors cursor-pointer shadow-md shadow-violet-500/10"
                >
                  Search
                </button>
              </form>

              {/* Navigation Tabs */}
              <div className="flex border-b border-zinc-200 dark:border-zinc-800 pb-px">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`py-2.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                    activeTab === "all"
                      ? "border-violet-500 text-violet-600 dark:text-violet-400"
                      : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                  }`}
                >
                  Recommended Blueprints
                </button>
                <button
                  onClick={() => setActiveTab("saved")}
                  className={`py-2.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === "saved"
                      ? "border-violet-500 text-violet-600 dark:text-violet-400"
                      : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                  }`}
                >
                  <Star size={14} className={activeTab === "saved" ? "fill-violet-500/10" : ""} />
                  Saved Library ({savedIds.length})
                </button>
              </div>
            </div>

            {/* Blueprints Grid */}
            <div>
              {filteredProblems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredProblems.map((prob) => (
                    <ProblemCard
                      key={prob.id}
                      blueprint={prob}
                      isSaved={savedIds.includes(prob.id)}
                      onToggleSave={handleToggleSave}
                      onClickDetails={(bp) => {
                        // Forward to the detailed dynamic route page
                        router.push(`/problems/${bp.id}`);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/10">
                  <span className="text-3xl text-zinc-400">🔍</span>
                  <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                    No blueprints found
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs mx-auto font-medium">
                    Try updating your search query, selecting another domain filter, or brainstorm a new one!
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT PANEL: User profile, AI Mentor, Searches (Span 4) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* User Profile Card */}
            <UserProfileCard user={displayUser} onRefreshCredits={handleRefreshCredits} />

            {/* AI Innovation Mentor chat assistant */}
            <AIMentorCard />

            {/* Recent Searches Panel */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                Recent Searches
              </h3>
              {recentSearches.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((search) => (
                    <button
                      key={search}
                      onClick={() => handleRecentSearchClick(search)}
                      className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-xs font-semibold text-zinc-600 dark:text-zinc-400 transition-colors cursor-pointer"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 font-medium">
                  No recent searches.
                </p>
              )}
            </div>

            {/* Platform Stats Card */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-tr from-violet-600/5 to-indigo-600/5 p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 font-mono flex items-center gap-1.5">
                <Sparkles size={12} />
                Global Sandbox Feed
              </h3>
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-zinc-500">Active blueprints</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-100">1,248</span>
                </div>
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-zinc-500">Hackathon teams synced</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-100">415</span>
                </div>
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-zinc-500">Total API operations</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-100">34k</span>
                </div>
              </div>
            </div>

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
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200/60 dark:border-zinc-800/80 space-y-1">
              <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Lightbulb size={12} className="text-amber-500" />
                Problem Statement
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                {selectedBlueprint.problemStatement}
              </p>
            </div>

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
                    className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-bold text-zinc-605 dark:text-zinc-400 font-mono"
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

      {/* ============================================================================
         B. INTERACTIVE BLUEPRINT GENERATOR MODAL
         ========================================================================== */}
      {showGeneratorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Sparkles size={18} className="text-violet-500 animate-pulse" />
                Brainstorm New Blueprint
              </h3>
              {generatingState !== "loading" && (
                <button
                  onClick={handleCloseGenerator}
                  className="p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {generatingState === "idle" && (
              <form onSubmit={handleGenerateBlueprintSubmit} className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
                {generatorError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold leading-relaxed">
                    ⚠️ {generatorError}
                  </div>
                )}

                {/* 1. Project Goal */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Project Goal *
                  </label>
                  <textarea
                    required
                    placeholder="Describe what you want to build (e.g. An AI-powered dashboard that aggregates water quality sensors and alerts fishermen in real time)."
                    value={generatorGoal}
                    onChange={(e) => setGeneratorGoal(e.target.value)}
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-955 text-xs focus:ring-2 focus:ring-violet-500 outline-none leading-relaxed resize-none text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                {/* 2. Target Domain */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Target Domain
                  </label>
                  <select
                    value={generatorIndustry}
                    onChange={(e) => setGeneratorIndustry(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none cursor-pointer text-zinc-800 dark:text-zinc-200"
                  >
                    <option value="ClimateTech">ClimateTech</option>
                    <option value="HealthTech">HealthTech</option>
                    <option value="EdTech">EdTech</option>
                    <option value="DeFi">DeFi & Web3</option>
                  </select>
                </div>

                {/* 3. Team Skills */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Team Skills
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. React coding, UX design, basic Python data models"
                    value={generatorSkills}
                    onChange={(e) => setGeneratorSkills(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                {/* 4. Programming Languages */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Programming Languages
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TypeScript, Python, Rust"
                    value={generatorLanguages}
                    onChange={(e) => setGeneratorLanguages(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-200"
                  />
                </div>

                {/* 5. Team Size & Duration */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Team Size
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={generatorTeamSize}
                      onChange={(e) => setGeneratorTeamSize(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Duration
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 48 hours, 2 weeks"
                      value={generatorDuration}
                      onChange={(e) => setGeneratorDuration(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-200"
                    />
                  </div>
                </div>

                {/* 6. Budget & Complexity */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Budget Limit
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. $0 (free tiers)"
                      value={generatorBudget}
                      onChange={(e) => setGeneratorBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-855 dark:text-zinc-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Complexity
                    </label>
                    <select
                      value={generatorDifficulty}
                      onChange={(e) => setGeneratorDifficulty(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none cursor-pointer text-zinc-800 dark:text-zinc-200"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                {/* Cost tracker */}
                <div className="pt-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 flex justify-between">
                  <span>Credit cost: 1 Credit</span>
                  <span>Remaining: {localCredits} Credits</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-md shadow-violet-500/10 cursor-pointer"
                >
                  Generate AI Blueprint
                </button>
              </form>
            )}

            {generatingState === "loading" && (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-5">
                <div className="relative w-14 h-14">
                  <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-300">Consulting AI Innovation Mentor...</h4>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 animate-pulse">Analyzing problem space & scaling milestones...</p>
                </div>
              </div>
            )}

            {generatingState === "complete" && newlyCreatedBlueprint && (
              <div className="space-y-5 animate-in zoom-in-95 duration-200 max-h-[65vh] overflow-y-auto pr-1">
                <div className="text-center space-y-2">
                  <span className="text-3xl">🚀</span>
                  <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Blueprint Successfully Synthesized!
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Your AI Innovation Mentor has finalized your project architecture.
                  </p>
                </div>

                {/* beautiful preview display card */}
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40 text-left space-y-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
                      {newlyCreatedBlueprint.categoryLabel}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                      {newlyCreatedBlueprint.difficulty}
                    </span>
                  </div>
                  <h5 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {newlyCreatedBlueprint.title}
                  </h5>
                  <div className="space-y-1">
                    <h6 className="text-[10px] uppercase font-bold text-zinc-400">Problem Statement</h6>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium line-clamp-3">
                      {newlyCreatedBlueprint.problemStatement}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <h6 className="text-[10px] uppercase font-bold text-zinc-400">Recommended Tech Stack</h6>
                    <div className="flex flex-wrap gap-1.5">
                      {newlyCreatedBlueprint.techStack.map((tech) => (
                        <span key={tech} className="px-2 py-0.5 bg-zinc-200 dark:bg-zinc-900 rounded text-[10px] font-mono text-zinc-600 dark:text-zinc-400">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedBlueprint(newlyCreatedBlueprint);
                      handleCloseGenerator();
                      // Redirect directly to the full page!
                      router.push(`/problems/${newlyCreatedBlueprint.id}`);
                    }}
                    className="flex-grow py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all cursor-pointer shadow text-center flex items-center justify-center gap-1.5"
                  >
                    <span>Open Full AI Roadmap</span>
                    <Sparkles size={14} />
                  </button>
                  <button
                    onClick={handleCloseGenerator}
                    className="px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
