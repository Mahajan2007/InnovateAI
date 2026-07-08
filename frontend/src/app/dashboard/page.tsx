"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WelcomeCard from "@/components/dashboard/WelcomeCard";
import UserProfileCard from "@/components/dashboard/UserProfileCard";
import ProblemCard, { ProblemBlueprintMock } from "@/components/dashboard/ProblemCard";
import DomainCard from "@/components/dashboard/DomainCard";
import { Sparkles, Lightbulb, Code, Rocket, Star, Check } from "@/components/Icons";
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
  const { user, loading, refreshEmailVerification, resendVerificationEmail, isMockMode } = useAuth();
  const router = useRouter();

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [user, loading, router]);

  const [problems, setProblems] = useState<ProblemBlueprintMock[]>(ALL_MOCK_PROBLEMS);
  const [savedIds, setSavedIds] = useState<string[]>(["mock_prob_sugasense"]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "saved" | "gamification">("all");

  // Gamification States
  const [innovationPoints, setInnovationPoints] = useState(340);
  const [selectedBadge, setSelectedBadge] = useState<{ id: string; name: string; desc: string; icon: string; earned: boolean } | null>(null);

  const weeklyChallenges = [
    { id: 1, text: "Invite 2 Collaborators", target: 2, current: 1, points: 50 },
    { id: 2, text: "Brainstorm 3 custom blueprints", target: 3, current: 1, points: 75 },
    { id: 3, text: "Evaluate SWOT Viability Index", target: 1, current: 0, points: 30 },
  ];

  const leaderboard = [
    { rank: 1, name: "Elena Rostova", points: 650, role: "Researcher", level: 5, avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=elena" },
    { rank: 2, name: "Alex Rivera", points: 340, role: "Student (You)", level: 3, avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=alex" },
    { rank: 3, name: "Sarah Connor", points: 290, role: "Founder", level: 2, avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=sarah" },
    { rank: 4, name: "Marcus Aurelius", points: 180, role: "Developer", level: 1, avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=marcus" },
  ];
  
  // Verification states
  const [verificationSent, setVerificationSent] = useState(false);
  const [verifyingLoading, setVerifyingLoading] = useState(false);

  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      setVerificationSent(true);
      setTimeout(() => setVerificationSent(false), 5000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateVerification = async () => {
    setVerifyingLoading(true);
    try {
      await refreshEmailVerification();
    } catch (err) {
      console.error(err);
    }
    setVerifyingLoading(false);
  };
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "CGM sensor",
    "water tracking",
    "AST compiler",
  ]);

  // Selected blueprint detail modal state
  const [selectedBlueprint, setSelectedBlueprint] = useState<ProblemBlueprintMock | null>(null);
  
  // Custom new blueprint generator modal state
  const [showGeneratorModal, setShowGeneratorModal] = useState(false);

  // Upgraded Dashboard Custom States
  const [goals, setGoals] = useState({
    brainstorm: false,
    team: false,
    sprint: false,
    advisor: false,
  });
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Venture compiled: HealthTech monitor prediction scored.", time: "10m ago", type: "success" },
    { id: 2, text: "Welcome Rivera: Session initiated successfully.", time: "45m ago", type: "info" },
    { id: 3, text: "API Check: Fallback logic operational.", time: "2h ago", type: "warning" },
  ]);
  const [activeProgressId, setActiveProgressId] = useState("mock_prob_aquashield");
  const [progressPercent, setProgressPercent] = useState(60);
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);

  const chartData = [
    { day: "Mon", hours: 2, tasks: 1 },
    { day: "Tue", hours: 5, tasks: 3 },
    { day: "Wed", hours: 8, tasks: 4 },
    { day: "Thu", hours: 4, tasks: 2 },
    { day: "Fri", hours: 9, tasks: 6 },
    { day: "Sat", hours: 3, tasks: 1 },
    { day: "Sun", hours: 6, tasks: 3 },
  ];
  const [generatorGoal, setGeneratorGoal] = useState("");
  const [generatorTargetUsers, setGeneratorTargetUsers] = useState("");
  const [generatorIndustry, setGeneratorIndustry] = useState("ClimateTech");
  const [generatorSdgPreference, setGeneratorSdgPreference] = useState("");
  const [generatorSkills, setGeneratorSkills] = useState("");
  const [generatorLanguages, setGeneratorLanguages] = useState("");
  const [generatorTeamSize, setGeneratorTeamSize] = useState("1");
  const [generatorDuration, setGeneratorDuration] = useState("48 hours");
  const [generatorBudget, setGeneratorBudget] = useState("$0 (Free Tiers)");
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
      setNotifications(prev => [
        { id: Date.now(), text: "Credits topped up successfully (+5 credits).", time: "Just now", type: "success" },
        ...prev
      ]);
    }
  };

  const handleToggleGoal = (key: "brainstorm" | "team" | "sprint" | "advisor") => {
    const isCompleted = !goals[key];
    setGoals(prev => ({ ...prev, [key]: isCompleted }));
    
    let reward = 10;
    let name = "Brainstorm Idea";
    if (key === "team") { reward = 15; name = "Build Team"; }
    else if (key === "sprint") { reward = 15; name = "Plan Sprint"; }
    else if (key === "advisor") { reward = 20; name = "Startup Advice"; }

    const xpReward = reward * 5;

    if (isCompleted) {
      setLocalCredits(prev => (prev !== null ? prev + reward : reward));
      setInnovationPoints(prev => prev + xpReward);
      setNotifications(prev => [
        { id: Date.now(), text: `Goal completed: "${name}" (+${reward} credits, +${xpReward} XP)!`, time: "Just now", type: "success" },
        ...prev
      ]);
    } else {
      setLocalCredits(prev => (prev !== null ? Math.max(0, prev - reward) : 0));
      setInnovationPoints(prev => Math.max(0, prev - xpReward));
      setNotifications(prev => [
        { id: Date.now(), text: `Goal reset: "${name}".`, time: "Just now", type: "info" },
        ...prev
      ]);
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
          targetUsers: generatorTargetUsers,
          sdgPreference: generatorSdgPreference,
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
        innovationScore: newBlue.innovationScore || 85,
        expectedImpact: newBlue.expectedImpact || "",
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
        innovationScore: newBlue.innovationScore || 85,
        expectedImpact: newBlue.expectedImpact || "",
        researchGap: newBlue.researchGap || "",
        proposedSolution: newBlue.proposedSolution || "",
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
    setGeneratorTargetUsers("");
    setGeneratorSdgPreference("");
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

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        
        {/* Email Verification Banner */}
        {user && !user.emailVerified && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-400 text-xs font-semibold leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              <div>
                <p className="font-bold">Your email address is not verified.</p>
                <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">Some features might be restricted until verified.</p>
              </div>
            </div>
            <div className="flex gap-2">
              {isMockMode ? (
                <button
                  type="button"
                  onClick={handleSimulateVerification}
                  disabled={verifyingLoading}
                  className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-[10px] transition-colors cursor-pointer"
                >
                  {verifyingLoading ? "Verifying..." : "💡 Simulate Verify"}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-[10px] transition-colors cursor-pointer"
                  >
                    {verificationSent ? "Sent!" : "Resend Link"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateVerification}
                    className="px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-305 font-bold text-[10px] transition-colors cursor-pointer"
                  >
                    I Verified Already
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Welcome Greeting Card */}
        <WelcomeCard
          displayName={displayUser.displayName}
          savedCount={savedIds.length}
          onGenerateClick={() => setShowGeneratorModal(true)}
        />

        {/* Quick Actions Panel */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => setShowGeneratorModal(true)}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all text-left shadow-sm cursor-pointer flex flex-col justify-between h-28 group"
          >
            <div className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Sparkles size={16} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Brainstorm Idea</h4>
              <p className="text-[10px] text-zinc-500 mt-0.5">Generate custom blueprint</p>
            </div>
          </button>

          <button
            onClick={() => router.push("/team-builder")}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all text-left shadow-sm cursor-pointer flex flex-col justify-between h-28 group"
          >
            <div className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Code size={16} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Build Team</h4>
              <p className="text-[10px] text-zinc-500 mt-0.5">Configure role recommendations</p>
            </div>
          </button>

          <button
            onClick={() => router.push("/sprint-planner")}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all text-left shadow-sm cursor-pointer flex flex-col justify-between h-28 group"
          >
            <div className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Rocket size={16} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Plan Sprint</h4>
              <p className="text-[10px] text-zinc-500 mt-0.5">Generate 6-week roadmaps</p>
            </div>
          </button>

          <button
            onClick={() => router.push("/startup-advisor")}
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all text-left shadow-sm cursor-pointer flex flex-col justify-between h-28 group"
          >
            <div className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Lightbulb size={16} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Startup Advice</h4>
              <p className="text-[10px] text-zinc-500 mt-0.5">SWOT analysis & viability index</p>
            </div>
          </button>
        </div>
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: Charts, Domains, Blueprints list (Span 8) */}
          <div className="lg:col-span-8 space-y-8">

            {/* Responsive SVG Activity Chart */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                    Sandbox Development Activity
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">Interactive tracker mapping hours coded & tasks resolved</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-zinc-450 dark:text-zinc-400 font-bold">Total: 37 Hours</span>
                </div>
              </div>

              {/* Responsive SVG container */}
              <div className="relative w-full h-48 border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-xl overflow-visible p-2">
                <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="30" x2="500" y2="30" stroke="currentColor" strokeDasharray="3 3" className="text-zinc-200 dark:text-zinc-900" />
                  <line x1="0" y1="75" x2="500" y2="75" stroke="currentColor" strokeDasharray="3 3" className="text-zinc-200 dark:text-zinc-900" />
                  <line x1="0" y1="120" x2="500" y2="120" stroke="currentColor" strokeDasharray="3 3" className="text-zinc-200 dark:text-zinc-900" />

                  {/* Gradient fill def */}
                  <defs>
                    <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(139, 92, 246)" stopOpacity="0.25"/>
                      <stop offset="100%" stopColor="rgb(139, 92, 246)" stopOpacity="0"/>
                    </linearGradient>
                  </defs>

                  {/* Area polygon */}
                  <polygon
                    points="0,150 71.4,120 142.8,75 214.2,30 285.6,90 357,15 428.4,105 500,60 500,150"
                    fill="url(#area-grad)"
                  />

                  {/* Line polyline */}
                  <polyline
                    fill="none"
                    stroke="rgb(139, 92, 246)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="0,120 71.4,120 142.8,75 214.2,30 285.6,90 357,15 428.4,105 500,60"
                  />

                  {/* SVG interactive data circles */}
                  {[
                    { x: 71.4, y: 120 },  // Mon
                    { x: 142.8, y: 75 },  // Tue
                    { x: 214.2, y: 30 },  // Wed
                    { x: 285.6, y: 90 },  // Thu
                    { x: 357, y: 15 },    // Fri
                    { x: 428.4, y: 105 }, // Sat
                    { x: 500, y: 60 }     // Sun
                  ].map((pt, idx) => (
                    <circle
                      key={idx}
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredChartIdx === idx ? "6" : "4"}
                      className="fill-violet-600 dark:fill-violet-400 stroke-white dark:stroke-zinc-900 cursor-pointer transition-all duration-200"
                      strokeWidth="2.5"
                      onMouseEnter={() => setHoveredChartIdx(idx)}
                      onMouseLeave={() => setHoveredChartIdx(null)}
                    />
                  ))}
                </svg>

                {/* Day labels layout */}
                <div className="flex justify-between items-center text-[10px] font-bold font-mono text-zinc-400 px-2 mt-2">
                  {chartData.map((d, i) => (
                    <span key={i} className={hoveredChartIdx === i ? "text-violet-500" : ""}>
                      {d.day}
                    </span>
                  ))}
                </div>

                {/* Tooltip Overlay */}
                {hoveredChartIdx !== null && (
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white text-[10px] font-bold shadow-lg border border-zinc-700/50 flex gap-3 animate-fade-in">
                    <span>📅 {chartData[hoveredChartIdx].day}</span>
                    <span>💻 {chartData[hoveredChartIdx].hours} hrs</span>
                    <span>✅ {chartData[hoveredChartIdx].tasks} tasks</span>
                  </div>
                )}
              </div>
            </div>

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
                  className="flex-grow px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-805 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all shadow-sm font-medium"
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
                      : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-550 dark:hover:text-zinc-300"
                  }`}
                >
                  Recommended Blueprints
                </button>
                <button
                  onClick={() => setActiveTab("saved")}
                  className={`py-2.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === "saved"
                      ? "border-violet-500 text-violet-600 dark:text-violet-400"
                      : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-550 dark:hover:text-zinc-300"
                  }`}
                >
                  <Star size={14} className={activeTab === "saved" ? "fill-violet-500/10" : ""} />
                  Saved Library ({savedIds.length})
                </button>
                <button
                  onClick={() => setActiveTab("gamification")}
                  className={`py-2.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === "gamification"
                      ? "border-violet-500 text-violet-600 dark:text-violet-400"
                      : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-550 dark:hover:text-zinc-300"
                  }`}
                >
                  🏆 Gamification Center
                </button>
              </div>
            </div>

            {/* Blueprints Grid / Gamification center */}
            <div>
              {activeTab === "gamification" ? (
                <div className="space-y-6 animate-in fade-in duration-200 text-left">
                  {/* XP & Level Progress Bar */}
                  <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-extrabold text-zinc-400 dark:text-zinc-500 tracking-wider">XP Achievement Progress</span>
                        <div className="flex items-center gap-2">
                          <h4 className="text-lg font-black text-zinc-900 dark:text-zinc-100">
                            Innovation Level {Math.floor(innovationPoints / 150) + 1}
                          </h4>
                          <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                            ({innovationPoints} total XP points)
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-zinc-500">
                          {innovationPoints % 150} / 150 XP to Next Level
                        </span>
                      </div>
                    </div>

                    {/* Progress slider bar */}
                    <div className="w-full bg-zinc-100 dark:bg-zinc-950 rounded-full h-3 border border-zinc-200/45 dark:border-zinc-900/40 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-violet-600 to-indigo-600 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${((innovationPoints % 150) / 150) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Grid layout: Badges & Weekly Challenges */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Badges list */}
                    <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                        Innovation Badges Portfolio
                      </h4>
                      <p className="text-[10px] text-zinc-500">Click any badge to view achievement criteria.</p>

                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { id: "early_adopter", name: "Early Adopter", desc: "Joined InnovateAI early to pioneer sandbox tools.", icon: "🚀", earned: true },
                          { id: "ai_architect", name: "AI Architect", desc: "Earned by generating 5+ custom AI blueprints.", icon: "🧠", earned: true },
                          { id: "team_captain", name: "Team Captain", desc: "Earned by inviting 3+ team members to project files.", icon: "👥", earned: true },
                          { id: "sprint_master", name: "Sprint Master", desc: "Earned by configuring an agile 6-week roadmap.", icon: "📅", earned: innovationPoints >= 400 },
                          { id: "viability_guru", name: "Viability Guru", desc: "Earned by checking startup scores above 90%.", icon: "💎", earned: false },
                          { id: "clean_sweep", name: "Clean Sweep", desc: "Complete all daily checklist goals inside dashboard.", icon: "🔥", earned: Object.values(goals).every(Boolean) },
                        ].map((badge) => (
                          <div
                            key={badge.id}
                            onClick={() => setSelectedBadge(badge)}
                            className={`p-3 rounded-xl border flex flex-col items-center text-center cursor-pointer transition-all ${
                              badge.earned
                                ? "bg-violet-500/5 border-violet-500/20 hover:border-violet-500/40 hover:scale-105"
                                : "bg-zinc-50/50 dark:bg-zinc-950/20 border-zinc-200 dark:border-zinc-900 opacity-60 hover:opacity-80"
                            }`}
                          >
                            <span className="text-2xl mb-1.5">{badge.icon}</span>
                            <span className="text-[9px] font-extrabold uppercase tracking-wide leading-tight line-clamp-1">
                              {badge.name}
                            </span>
                            <span className={`text-[8px] font-bold mt-1 ${badge.earned ? "text-violet-600 dark:text-violet-400" : "text-zinc-400"}`}>
                              {badge.earned ? "Earned" : "Locked"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Weekly Challenges */}
                    <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                        Weekly Sprint Challenges
                      </h4>
                      <div className="space-y-3">
                        {weeklyChallenges.map((ch) => (
                          <div key={ch.id} className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-bold text-zinc-855 dark:text-zinc-205">{ch.text}</span>
                              <span className="text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400">
                                +{ch.points} XP
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-zinc-450 dark:text-zinc-500 font-mono">
                              <span>Progress: {ch.current}/{ch.target}</span>
                              <span>{Math.min(100, Math.floor((ch.current / ch.target) * 100))}%</span>
                            </div>
                            <div className="w-full bg-zinc-100 dark:bg-zinc-950 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-violet-600 h-1.5 rounded-full"
                                style={{ width: `${Math.min(100, (ch.current / ch.target) * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Global Sandbox Leaderboard */}
                  <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                      Global Sandbox Leaderboard
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse font-semibold">
                        <thead>
                          <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 uppercase font-mono tracking-wider font-extrabold text-[10px]">
                            <th className="p-3">Rank</th>
                            <th className="p-3">Innovator</th>
                            <th className="p-3">System Role</th>
                            <th className="p-3 text-center">Current Level</th>
                            <th className="p-3 text-right">XP Points</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                          {leaderboard.map((item, idx) => (
                            <tr
                              key={idx}
                              className={`hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20 transition-colors ${
                                item.name.includes("You") ? "bg-violet-500/5 text-violet-700 dark:text-violet-300" : ""
                              }`}
                            >
                              <td className="p-3 font-mono font-bold">
                                {item.rank === 1 ? "🥇" : item.rank === 2 ? "🥈" : item.rank === 3 ? "🥉" : `#${item.rank}`}
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-lg bg-violet-650/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-[9px] font-mono">
                                    {item.name.substring(0, 2).toUpperCase()}
                                  </div>
                                  <span>{item.name}</span>
                                </div>
                              </td>
                              <td className="p-3 text-[10px] text-zinc-450 dark:text-zinc-500 font-bold uppercase tracking-wide">
                                {item.role}
                              </td>
                              <td className="p-3 text-center font-mono font-bold">Level {item.level}</td>
                              <td className="p-3 text-right font-mono font-bold text-violet-600 dark:text-violet-400">
                                {item.name.includes("You") ? innovationPoints : item.points} pts
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : filteredProblems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredProblems.map((prob) => (
                    <ProblemCard
                      key={prob.id}
                      blueprint={prob}
                      isSaved={savedIds.includes(prob.id)}
                      onToggleSave={handleToggleSave}
                      onClickDetails={(bp) => {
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

          {/* RIGHT PANEL: Profile, Progress, Goals, Notifications, AI recommendations (Span 4) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* User Profile Card */}
            <UserProfileCard user={displayUser} onRefreshCredits={handleRefreshCredits} />

            {/* Active Project Progress Card & Completion Tracker */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono flex items-center gap-1.5">
                <Rocket size={14} className="text-violet-500" />
                Venture Roadmap Progress
              </h3>

              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Select Active Project</label>
                <select
                  value={activeProgressId}
                  onChange={(e) => setActiveProgressId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-semibold cursor-pointer outline-none focus:ring-1 focus:ring-violet-500 text-zinc-800 dark:text-zinc-200"
                >
                  <option value="mock_prob_aquashield">AquaShield AI Sensor Mesh</option>
                  <option value="mock_prob_sugasense">SugaSense CGM Predictor</option>
                  <option value="mock_prob_lexilearn">LexiLearn Gaze Adapter</option>
                </select>
              </div>

              {/* Progress Slider */}
              <div className="space-y-2 pt-1">
                <div className="flex justify-between items-center text-xs font-bold font-mono">
                  <span className="text-zinc-500">Completion</span>
                  <span className="text-violet-600 dark:text-violet-400">{progressPercent}%</span>
                </div>
                
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="20"
                  value={progressPercent}
                  onChange={(e) => {
                    const newPerc = Number(e.target.value);
                    setProgressPercent(newPerc);
                    setNotifications(prev => [
                      { id: Date.now(), text: `Updated progress for ${activeProgressId === 'mock_prob_aquashield' ? 'AquaShield' : 'SugaSense'} to ${newPerc}%.`, time: "Just now", type: "info" },
                      ...prev
                    ]);
                  }}
                  className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-violet-600 focus:outline-none"
                />
                
                <div className="flex justify-between text-[8px] font-bold text-zinc-400 font-mono px-0.5">
                  <span>0%</span>
                  <span>Setup</span>
                  <span>MVP</span>
                  <span>Beta</span>
                  <span>Ready</span>
                </div>
              </div>
            </div>

            {/* Daily Goals Checklist */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                  Daily Tasks Checklist
                </h3>
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  {Object.values(goals).filter(Boolean).length}/4 Done
                </span>
              </div>

              <div className="space-y-3 pt-1">
                {[
                  { key: "brainstorm", label: "Brainstorm 1 Custom AI Blueprint", reward: 10 },
                  { key: "team", label: "Recommend 1 Engineering Team", reward: 15 },
                  { key: "sprint", label: "Schedule 1 Agile 6-Week Roadmap", reward: 15 },
                  { key: "advisor", label: "Evaluate 1 Startup Viability Index", reward: 20 },
                ].map((g) => (
                  <div
                    key={g.key}
                    onClick={() => handleToggleGoal(g.key as "brainstorm" | "team" | "sprint" | "advisor")}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                      goals[g.key as keyof typeof goals]
                        ? "bg-violet-600 border-violet-600 text-white"
                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 group-hover:border-violet-500/50"
                    }`}>
                      {goals[g.key as keyof typeof goals] && <Check size={12} />}
                    </div>
                    <div className="flex-grow">
                      <p className={`text-xs font-semibold leading-none ${
                        goals[g.key as keyof typeof goals]
                          ? "text-zinc-400 dark:text-zinc-500 line-through"
                          : "text-zinc-700 dark:text-zinc-300"
                      }`}>
                        {g.label}
                      </p>
                      <span className="text-[9px] font-bold text-violet-500 mt-0.5 block">+{g.reward} energy credits</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notifications Hub Panel */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-5 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                System Log Alerts
              </h3>
              
              <div className="space-y-3 max-h-[170px] overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div key={n.id} className="text-[11px] leading-relaxed border-b border-zinc-100 dark:border-zinc-900/60 pb-2.5 last:border-b-0 last:pb-0">
                    <div className="flex justify-between items-start gap-2">
                      <span className={`font-semibold ${
                        n.type === 'success'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : n.type === 'warning'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-zinc-600 dark:text-zinc-400'
                      }`}>
                        {n.text}
                      </span>
                      <span className="text-[9px] text-zinc-450 dark:text-zinc-500 font-mono whitespace-nowrap">{n.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Mentorship Recommendations */}
            <div className="rounded-2xl border border-violet-500/10 bg-violet-500/5 p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 font-mono flex items-center gap-1.5">
                <Sparkles size={12} className="animate-pulse" />
                AI Strategy Recommendation
              </h3>
              <p className="text-[11px] text-zinc-650 dark:text-zinc-400 leading-relaxed font-semibold">
                {activeCategory === "healthtech"
                  ? "We recommend examining 'SugaSense predict CGM Predictor' to analyze LSTM network configurations and secure patient cohort database structures."
                  : activeCategory === "climatetech"
                  ? "We recommend examining 'AquaShield AI Sensor Mesh' to map LoRaWAN mesh network parameters and Scope 3 greenhouse accounting logs."
                  : "Based on your active interest, launch the Startup Advisor on 'AquaShield AI' to calculate SaaS revenue splits and model GTM campaigns."}
              </p>
            </div>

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
          <div className={`relative w-full ${generatingState === "complete" ? "max-w-2xl" : "max-w-md"} rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 transition-all`}>
            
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
              <div className="space-y-6 animate-in zoom-in-95 duration-200 max-h-[70vh] overflow-y-auto pr-1.5">
                
                {/* Completion header card */}
                <div className="text-center space-y-2 pb-4 border-b border-zinc-150 dark:border-zinc-800">
                  <span className="text-4xl animate-bounce inline-block">🚀</span>
                  <h4 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Blueprint Successfully Synthesized!
                  </h4>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
                    Your AI Innovation Mentor has finalized your project architecture. Check the cards below.
                  </p>
                </div>

                {/* CARDS DISPLAY CONTAINER */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Card 1: Overview & Innovation Score */}
                  <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 space-y-3.5 relative overflow-hidden md:col-span-2 text-left">
                    <div className="absolute top-4 right-4 text-center">
                      {/* Interactive Circular Innovation Score Gauge */}
                      <div className="relative w-14 h-14 flex items-center justify-center bg-violet-500/10 rounded-full border border-violet-500/20 shadow-inner mx-auto">
                        <span className="text-xs font-bold text-violet-600 dark:text-violet-400 font-mono">
                          {newlyCreatedBlueprint.innovationScore || 85}%
                        </span>
                        <div className="absolute inset-0.5 rounded-full border-2 border-violet-500 border-t-transparent animate-spin duration-1000 opacity-20" />
                      </div>
                      <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest mt-1 font-mono">Innovation</p>
                    </div>

                    <div className="space-y-1 max-w-[80%]">
                      <div className="flex gap-2 items-center">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-violet-500/10 text-violet-655 dark:text-violet-400 border border-violet-500/20">
                          {newlyCreatedBlueprint.categoryLabel}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                          {newlyCreatedBlueprint.difficulty}
                        </span>
                      </div>
                      <h5 className="text-base font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 pt-1 leading-snug">
                        {newlyCreatedBlueprint.title}
                      </h5>
                    </div>
                  </div>

                  {/* Card 2: Real-world Problem & Target Users */}
                  <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-3 text-left">
                    <h6 className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-1.5 font-mono">
                      <span>🎯</span> Target & Problem
                    </h6>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        <strong className="text-zinc-800 dark:text-zinc-200">Beneficiaries:</strong> {generatorTargetUsers || "Target Users"}
                      </p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-450 leading-relaxed font-medium">
                        {newlyCreatedBlueprint.problemStatement}
                      </p>
                    </div>
                  </div>

                  {/* Card 3: Expected Impact & Aligned SDGs */}
                  <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-3 text-left">
                    <h6 className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-mono">
                      <span>📈</span> Expected Impact
                    </h6>
                    <div className="space-y-3">
                      <p className="text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed font-semibold bg-emerald-500/5 dark:bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20 text-emerald-800 dark:text-emerald-400">
                        {newlyCreatedBlueprint.expectedImpact || "Generates positive socio-environmental outcomes."}
                      </p>
                      {newlyCreatedBlueprint.sdgGoals && newlyCreatedBlueprint.sdgGoals.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[10px] font-bold text-zinc-400 uppercase font-mono">UN SDG Alignment:</p>
                          <div className="flex flex-wrap gap-1">
                            {newlyCreatedBlueprint.sdgGoals.map((sdg) => (
                              <span key={sdg} className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded text-[9px] font-bold border border-zinc-200/50 dark:border-zinc-700/50">
                                {sdg}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card 4: Existing Solutions vs. Research Gap */}
                  <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-3 md:col-span-2 text-left">
                    <h6 className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5 font-mono">
                      <span>🕵️</span> Competitive Context
                    </h6>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold text-zinc-450 dark:text-zinc-550 uppercase font-mono">Legacy Workarounds:</p>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                          {(newlyCreatedBlueprint.currentSolutions || []).map((sol, idx) => (
                            <li key={idx} className="leading-relaxed">{sol}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-3 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-1">
                        <p className="text-[10px] font-bold text-amber-600 dark:text-amber-450 uppercase font-mono">The Innovation Gap:</p>
                        <p className="text-xs text-zinc-600 dark:text-zinc-350 leading-relaxed font-semibold">
                          {newlyCreatedBlueprint.researchGap}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 5: Proposed Tech Implementation */}
                  <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-3.5 md:col-span-2 text-left">
                    <h6 className="text-[10px] font-bold uppercase tracking-wider text-indigo-650 dark:text-indigo-400 flex items-center gap-1.5 font-mono">
                      <span>🛠️</span> Proposed AI Tech Stack
                    </h6>
                    <div className="flex flex-wrap gap-1.5">
                      {newlyCreatedBlueprint.techStack.map((tech) => (
                        <span key={tech} className="px-2.5 py-1 bg-zinc-50 dark:bg-zinc-950/80 rounded-xl text-[10px] font-mono font-bold text-zinc-600 dark:text-zinc-450 border border-zinc-200 dark:border-zinc-800">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Modal footer actions */}
                <div className="flex gap-2 pt-4 border-t border-zinc-150 dark:border-zinc-800">
                  <button
                    onClick={() => {
                      setSelectedBlueprint(newlyCreatedBlueprint);
                      handleCloseGenerator();
                      router.push(`/problems/${newlyCreatedBlueprint.id}`);
                    }}
                    className="flex-grow py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all cursor-pointer shadow shadow-violet-500/10 text-center flex items-center justify-center gap-1.5"
                  >
                    <span>Open Interactive AI Roadmap</span>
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

      {/* Gamification Badge details modal */}
      {selectedBadge && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 max-w-sm w-full rounded-2xl p-6 space-y-4 shadow-xl text-center relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-650 cursor-pointer"
            >
              <span className="text-lg">✕</span>
            </button>

            <div className="w-16 h-16 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center text-4xl mx-auto shadow-inner">
              {selectedBadge.icon}
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-black uppercase text-zinc-900 dark:text-zinc-100">{selectedBadge.name} Badge</h3>
              <p className="text-xs text-zinc-500 font-semibold leading-relaxed">
                {selectedBadge.desc}
              </p>
            </div>

            <div className={`py-1.5 px-3 rounded-lg text-[10px] font-extrabold uppercase inline-block border ${
              selectedBadge.earned
                ? "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400"
                : "bg-zinc-100 border-zinc-200 dark:border-zinc-850 text-zinc-500"
            }`}>
              {selectedBadge.earned ? "Achievement Completed!" : "Locked - Fulfill criteria to earn"}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
