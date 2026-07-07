"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db, isConfigValid } from "@/firebase/firebase";
import { Sparkles, Lightbulb, Code, Star, Brain } from "@/components/Icons";
import { useAuth } from "@/context/AuthContext";

interface ProblemBlueprintDetail {
  id: string;
  title: string;
  problemStatement: string;
  category: string;
  categoryLabel: string;
  targetAudience: string;
  aiSolution: string;
  techStack: string[];
  keyFeatures: string[];
  monetization: string[];
  milestones: { id: string; task: string; phase: string }[];
  difficulty: "Easy" | "Moderate" | "Advanced";
  systemArchitecture?: string;
  databaseDesign?: string;
  apis?: { path: string; method: string; description: string }[];
  sdgGoals?: string[];
  currentSolutions?: string[];
  viewsCount: number;
  savesCount: number;
  creatorId: string;
  createdAt: string;
}

// Local search data fallback with full details
const LOCAL_BLUEPRINTS_DETAIL: ProblemBlueprintDetail[] = [
  {
    id: "mock_prob_aquashield",
    title: "AquaShield AI Sensor Mesh",
    problemStatement: "Small-scale coastal fisheries struggle to monitor water quality shifts and ocean micro-plastics, leading to ecosystem degradation and high-loss yield cycles.",
    category: "climatetech",
    categoryLabel: "ClimateTech",
    targetAudience: "Coastal aquaculture managers, environmental monitoring agencies, and marine conservationists.",
    aiSolution: "Deploy edge-AI camera modules on buoys running quantized YOLOv8 models, transmitting plastic density analytics via LoRaWAN to a real-time monitoring dashboard.",
    techStack: ["Next.js", "FastAPI", "PyTorch", "InfluxDB (Time Series)", "Tailwind CSS"],
    keyFeatures: [
      "Real-time waste density analytics dashboard",
      "Edge device connectivity status monitor",
      "Automated alerts via Webhook and SMS"
    ],
    monetization: [
      "Hardware-plus-Software bundle licensing",
      "Premium API webhooks for commercial fisheries",
      "Municipal environmental dashboard subscriptions"
    ],
    milestones: [
      { id: "m1", task: "Quantize YOLOv8 weights for low-power edge microcontrollers.", phase: "Phase 1: Model Optimization" },
      { id: "m2", task: "Establish local LoRaWAN transmission mesh networks.", phase: "Phase 2: Edge Connectivity" },
      { id: "m3", task: "Deploy Web dashboard with real-time alerting systems.", phase: "Phase 3: Web Dashboard Setup" }
    ],
    difficulty: "Moderate",
    sdgGoals: ["Goal 14: Life Below Water", "Goal 13: Climate Action"],
    currentSolutions: [
      "Manual water grab-sampling conducted once a month by local volunteers.",
      "Satellite imagery checks with low spatial resolution, unable to classify micro-plastics."
    ],
    viewsCount: 142,
    savesCount: 38,
    creatorId: "ai-mentor",
    createdAt: "2026-07-01",
  },
  {
    id: "mock_prob_sugasense",
    title: "SugaSense Predict CGM Predictor",
    problemStatement: "Type-2 diabetic patients lack real-time predictive analytics on glycemic index spikes, relying only on static retrospective measurements.",
    category: "healthtech",
    categoryLabel: "HealthTech",
    targetAudience: "Patients diagnosed with Type-2 diabetes, personal nutrition coaches, and endocrinologists.",
    aiSolution: "Analyze CGM (Continuous Glucose Monitor) streams using localized LSTM networks, forecasting blood sugar trends 3 hours in advance to recommend food intake adjustments.",
    techStack: ["React Native", "Python Serverless", "TensorFlow", "Firestore Database", "Tailwind CSS"],
    keyFeatures: [
      "CGM sensor stream bluetooth syncing",
      "Forward-facing glycemic forecast graphs",
      "Automatic nutrition adjustment notifications"
    ],
    monetization: [
      "Premium monthly subscription for patient predictive graphs",
      "Clinic-side portals for patient cohort tracking"
    ],
    milestones: [
      { id: "m1", task: "Train LSTM network on anonymized continuous bio-streams.", phase: "Phase 1: Neural Training" },
      { id: "m2", task: "Integrate Bluetooth Low Energy (BLE) sensor sync.", phase: "Phase 2: App Hardware Sync" },
      { id: "m3", task: "Build notification dispatch systems for hyper/hypo warnings.", phase: "Phase 3: Dispatch Systems" }
    ],
    difficulty: "Advanced",
    sdgGoals: ["Goal 3: Good Health & Well-being"],
    currentSolutions: [
      "Manual blood fingerprick check sheets written on paper logs.",
      "Retrospective dashboard charts reviewed during clinic check-ups once a quarter."
    ],
    viewsCount: 218,
    savesCount: 54,
    creatorId: "ai-mentor",
    createdAt: "2026-07-02",
  },
  {
    id: "mock_prob_lexilearn",
    title: "LexiLearn Gaze Adapter",
    problemStatement: "Dyslexic elementary students experience reading exclusion due to generic public school curricula that lack personalized visual text alignment.",
    category: "edtech",
    categoryLabel: "EdTech",
    targetAudience: "Dyslexic elementary school students, visual accessibility coaches, and primary teachers.",
    aiSolution: "Use text-to-speech with visual gaze tracking models. The interface automatically expands line-heights, adjusts color contrasts, and breaks syllables in real-time.",
    techStack: ["Next.js (App Router)", "NestJS", "HuggingFace Transformers", "PostgreSQL", "Tailwind CSS"],
    keyFeatures: [
      "WebGazer gazetracking browser adapters",
      "Variable contrast and syllable weight controls",
      "Voice recognition reading scoring cards"
    ],
    monetization: [
      "Monthly school district licensing packages",
      "Individual direct-to-parent subscription accounts"
    ],
    milestones: [
      { id: "m1", task: "Integrate WebGazer gaze-tracking libraries.", phase: "Phase 1: Eye Sync" },
      { id: "m2", task: "Develop font rendering pipeline with adjustable syllable weights.", phase: "Phase 2: Typography Logic" },
      { id: "m3", task: "Build interactive learning cards with voice recognition.", phase: "Phase 3: Grading Modules" }
    ],
    difficulty: "Moderate",
    sdgGoals: ["Goal 4: Quality Education"],
    currentSolutions: [
      "Legacy overlay plastic bookmarks used on paper reading sheets.",
      "Generic audio text readers that read text linearly without visual tracking sync."
    ],
    viewsCount: 95,
    savesCount: 22,
    creatorId: "ai-mentor",
    createdAt: "2026-07-04",
  },
  {
    id: "mock_prob_securechain",
    title: "SecureChain Vault Scanner",
    problemStatement: "Decentralized finance (DeFi) users suffer frequent losses due to phishing smart contracts that masquerade as verified protocols.",
    category: "defi",
    categoryLabel: "DeFi & Web3",
    targetAudience: "Decentralized application users, Web3 developers, and cybersecurity firms.",
    aiSolution: "A browser extension that parses contract transactions in the mempool, runs static analysis (Slither), and flags contract structural anomalies using AI classification.",
    techStack: ["Chrome Extension SDK", "Rust API", "Solidity (Slither)", "Vector Database"],
    keyFeatures: [
      "Mempool transaction hijack capture extensions",
      "Slither contract static vulnerability scans",
      "Risk assessment scoring UI widgets"
    ],
    monetization: [
      "Freemium browser extension scans",
      "Enterprise developer CI/CD scanning adapters"
    ],
    milestones: [
      { id: "m1", task: "Develop transaction interception pipeline in Chrome runtime.", phase: "Phase 1: Extension Hooks" },
      { id: "m2", task: "Expose Solidity AST scanning micro-service endpoints.", phase: "Phase 2: Scanner Services" },
      { id: "m3", task: "Create neural network model scoring contract risk metrics.", phase: "Phase 3: AI Scoring" }
    ],
    difficulty: "Advanced",
    sdgGoals: ["Goal 9: Industry & Innovation"],
    currentSolutions: [
      "Manual contract address validation checks on block scanners.",
      "Post-exploit threat notifications published on social feeds."
    ],
    viewsCount: 312,
    savesCount: 89,
    creatorId: "ai-mentor",
    createdAt: "2026-07-05",
  },
  {
    id: "mock_prob_ecogrid",
    title: "EcoGrid Transmission Optimizer",
    problemStatement: "Industrial energy management systems suffer from high grid transmission waste, lacking real-time load adaptation engines.",
    category: "climatetech",
    categoryLabel: "ClimateTech",
    targetAudience: "Smart grid operators, municipal power authorities, and heavy industrial facilities.",
    aiSolution: "Train reinforcement learning models using Proximal Policy Optimization (PPO) to predict active substation load spikes, dynamically scaling shunt reactor states and battery discharge rates.",
    techStack: ["Python", "Docker", "PyTorch (RL)", "Redis", "Grafana", "Next.js"],
    keyFeatures: [
      "Substation load forecasting graph",
      "Dynamic capacitor bank relays",
      "Carbon offset accounting integration"
    ],
    monetization: [
      "SaaS grid optimization licensing",
      "Shared energy efficiency cost savings metrics"
    ],
    milestones: [
      { id: "m1", task: "Formulate gym simulation environment for transmission lines.", phase: "Phase 1: Environment Setup" },
      { id: "m2", task: "Train PyTorch PPO reinforcement agent on substation datasets.", phase: "Phase 2: Agent Training" },
      { id: "m3", task: "Bind prediction relays to client monitoring dashboards.", phase: "Phase 3: Client Sync" }
    ],
    difficulty: "Advanced",
    sdgGoals: ["Goal 7: Affordable & Clean Energy", "Goal 13: Climate Action"],
    currentSolutions: [
      "Pre-scheduled manual load shedding schedules.",
      "Static rule-based capacitor switching algorithms that fail during weather exceptions."
    ],
    viewsCount: 78,
    savesCount: 15,
    creatorId: "ai-mentor",
    createdAt: "2026-07-06",
  },
  {
    id: "mock_prob_pulsesync",
    title: "PulseSync Cardio Companion",
    problemStatement: "Cardio rehabilitation patients struggle to sync active exercise sessions with doctors, leading to inconsistent telemetry logs.",
    category: "healthtech",
    categoryLabel: "HealthTech",
    targetAudience: "Cardiac rehabilitation patients, clinical cardiologists, and gym coaches.",
    aiSolution: "Ingest wearable heart-rate and blood-oxygen telemetry streams, running anomaly detection algorithms to classify arrhythmia patterns and sync medical summaries.",
    techStack: ["React Native", "Firebase Auth", "SQLite", "Node.js API", "Tailwind CSS"],
    keyFeatures: [
      "Continuous BLE wearable sensor sync",
      "Arrhythmia event capture log",
      "Secure clinical PDF health summaries"
    ],
    monetization: [
      "Patient app access via insurance reimbursement",
      "Clinic dashboard software integration licenses"
    ],
    milestones: [
      { id: "m1", task: "Establish BLE communication pipes for Apple Watch & Garmin APIs.", phase: "Phase 1: BLE Integration" },
      { id: "m2", task: "Deploy heart rate anomaly classification neural models.", phase: "Phase 2: Model Deployment" },
      { id: "m3", task: "Assemble automated clinical PDF summary dispatch systems.", phase: "Phase 3: Clinical Portals" }
    ],
    difficulty: "Easy",
    sdgGoals: ["Goal 3: Good Health & Well-being"],
    currentSolutions: [
      "Manual patient paper diary logs checking heart rates.",
      "Generic fitness logs that fail to categorize clinical arrhythmia anomalies."
    ],
    viewsCount: 65,
    savesCount: 11,
    creatorId: "ai-mentor",
    createdAt: "2026-07-07",
  }
];

export default function ProblemDetails() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const { id } = useParams();
  const [problem, setProblem] = useState<ProblemBlueprintDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  
  // Share tooltip indicator
  const [showShareTooltip, setShowShareTooltip] = useState(false);

  // Active Details sub-tab
  const [activeDetailsTab, setActiveDetailsTab] = useState("strategy");

  const handleExportPDF = () => {
    window.print();
  };

  // Show AI Solution automatically by default on page load
  const [aiState, setAiState] = useState<"hidden" | "generating" | "visible">("visible");
  const [generatorProgress, setGeneratorProgress] = useState("Brainstorming modular components...");

  useEffect(() => {
    async function loadProblem() {
      setIsLoading(true);
      try {
        if (isConfigValid && id) {
          const docRef = doc(db, "problems", id as string);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as ProblemBlueprintDetail;
            setProblem({
              ...data,
              id: docSnap.id,
              // Fallbacks for category label and optional parameters
              categoryLabel: data.categoryLabel || "AI Project",
              currentSolutions: data.currentSolutions || [
                "Legacy manual check logs.",
                "Non-automated offline calculations."
              ]
            });
            setIsLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error("Firestore read error, falling back to local dataset:", err);
      }
      
      // Check localStorage for custom generated mock blueprints
      const customBlueprints = JSON.parse(localStorage.getItem("custom_mock_blueprints") || "[]");
      const foundCustom = customBlueprints.find((p: { id: string }) => p.id === id);
      if (foundCustom) {
        setProblem(foundCustom);
        setIsLoading(false);
        return;
      }

      // Fallback search in local templates
      const found = LOCAL_BLUEPRINTS_DETAIL.find((p) => p.id === id);
      if (found) {
        setProblem(found);
      } else {
        // Mock generic details fallback if arbitrary ID
        setProblem({
          id: id as string,
          title: "Custom Problem Statement Details",
          problemStatement: "The problem represents a challenge identified by the sandbox queries. It contains technical bottlenecks that require system mapping.",
          category: "climatetech",
          categoryLabel: "ClimateTech",
          targetAudience: "General system developers and domain stakeholders.",
          aiSolution: "Quantize system architectures to run serverless micro-endpoints, syncing data with Firestore indices.",
          techStack: ["Next.js", "Firebase", "TypeScript", "Tailwind CSS"],
          keyFeatures: ["Dashboard analytics integration", "Serverless pipeline hooks"],
          monetization: ["Software as a Service subscription channels"],
          milestones: [
            { id: "1", task: "Configure repository frameworks.", phase: "Sprint 1" },
            { id: "2", task: "Deploy client-server APIs.", phase: "Sprint 2" }
          ],
          difficulty: "Moderate",
          sdgGoals: ["Goal 9: Industry & Innovation"],
          currentSolutions: ["Manual offline spreadsheets.", "Legacy retrofitted scripts."],
          viewsCount: 12,
          savesCount: 2,
          creatorId: "ai-mentor",
          createdAt: new Date().toISOString().split("T")[0]
        });
      }
      setIsLoading(false);
    }
    loadProblem();
  }, [id]);

  // Handle bookmark
  const handleSaveToggle = () => {
    setIsSaved(!isSaved);
    if (problem) {
      setProblem({
        ...problem,
        savesCount: isSaved ? problem.savesCount - 1 : problem.savesCount + 1
      });
    }
  };

  // Handle mock share url copy
  const handleShareClick = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setShowShareTooltip(true);
      setTimeout(() => setShowShareTooltip(false), 2000);
    });
  };

  // Trigger simulated AI Solution drawer
  const handleGenerateAiSolution = () => {
    setAiState("generating");
    setGeneratorProgress("Consulting AI Mentorship guidelines...");
    
    const steps = [
      "Analyzing user problem and target impact metrics...",
      "Selecting recommended backend stack parameters...",
      "Mapping development timeline milestones...",
      "Formulating software architectures..."
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setGeneratorProgress(steps[i]);
        i++;
      }
    }, 700);

    setTimeout(() => {
      clearInterval(interval);
      setAiState("visible");
    }, 3200);
  };

  if (authLoading || !user || isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center py-32 space-y-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
          </div>
          <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500 animate-pulse font-semibold">
            Resolving blueprint details session...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <Navbar />
        <main className="flex-grow flex flex-col items-center justify-center py-32 space-y-4 text-center">
          <span className="text-4xl">⚠️</span>
          <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">Problem Blueprint Not Found</h3>
          <p className="text-xs text-zinc-500 max-w-xs mx-auto">We couldn&apos;t locate the specified problem record in the sandbox database.</p>
          <Link href="/search" className="text-xs font-bold text-violet-600 hover:underline">Return to Search Sandbox</Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Print-only Technical Report Header */}
        <div className="hidden print:block border-b-2 border-zinc-800 pb-4 mb-8 text-black">
          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 font-mono">INNOVATEAI RESEARCH BLUEPRINT</span>
              <h1 className="text-3xl font-extrabold mt-1 text-zinc-900">{problem.title}</h1>
            </div>
            <div className="text-right text-xs font-mono text-zinc-600 space-y-0.5">
              <div>Domain: {problem.categoryLabel}</div>
              <div>Complexity: {problem.difficulty}</div>
              <div>Published: {problem.createdAt}</div>
            </div>
          </div>
          <div className="mt-2.5 text-[10px] font-mono text-zinc-500">
            Synthesized by InnovateAI Innovation Mentor on {new Date().toLocaleDateString()} • Verified PDF Document Export
          </div>
        </div>

        {/* Breadcrumb Header */}
        <div className="text-xs font-bold text-zinc-400 dark:text-zinc-500 font-mono mb-4 flex items-center gap-1.5 justify-center sm:justify-start print:hidden">
          <Link href="/" className="hover:text-zinc-600 dark:hover:text-zinc-400">HOME</Link>
          <span>/</span>
          <Link href="/search" className="hover:text-zinc-600 dark:hover:text-zinc-400">SEARCH</Link>
          <span>/</span>
          <span className="text-violet-500 uppercase">{problem.title}</span>
        </div>

        {/* Dynamic Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6 mb-8 text-center sm:text-left print:hidden">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-violet-500/20 bg-violet-500/5 text-violet-600 dark:text-violet-400">
                {problem.categoryLabel}
              </span>
              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 font-mono">
                Published {problem.createdAt}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {problem.title}
            </h1>
          </div>

          {/* Social stats */}
          <div className="flex items-center justify-center gap-6 text-xs font-mono text-zinc-500">
            <span>👁 {problem.viewsCount} Views</span>
            <span>⭐ {problem.savesCount} Saves</span>
          </div>
        </div>

        {/* Details Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Main details (Span 8) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* 1. Problem Description */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
              <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                <Lightbulb size={20} className="text-amber-500" />
                Problem Description
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 font-medium">
                {problem.problemStatement}
              </p>
            </div>

            {/* 2. Target Audience & Impact */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
              <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                <Brain size={20} className="text-violet-500" />
                Beneficiary Target & Impact
              </h3>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 font-medium">
                {problem.targetAudience}
              </p>
            </div>

            {/* 3. Current Solutions (Workarounds) */}
            {problem.currentSolutions && problem.currentSolutions.length > 0 && (
              <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
                <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                  <Code size={20} className="text-indigo-500" />
                  Current Solutions & Gaps
                </h3>
                <ul className="space-y-3.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 list-none pl-0">
                  {problem.currentSolutions.map((solution, index) => (
                    <li key={index} className="flex gap-2.5 items-start">
                      <span className="flex-shrink-0 w-5 h-5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-bold flex items-center justify-center mt-0.5 font-mono">
                        {index + 1}
                      </span>
                      <span className="leading-relaxed">{solution}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 4. AI SOLUTION BLUEPRINT DRAWER */}
            {aiState === "generating" && (
              <div className="p-12 rounded-2xl border border-dashed border-violet-500/30 bg-violet-500/5 text-center flex flex-col items-center justify-center space-y-4 animate-in fade-in duration-300">
                <div className="relative w-10 h-10">
                  <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-205">Compiling Mentor Blueprint...</h4>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 animate-pulse font-mono">{generatorProgress}</p>
                </div>
              </div>
            )}

            {aiState === "visible" && (
              <div className="p-6 rounded-2xl border border-violet-500/20 bg-gradient-to-tr from-violet-600/5 to-indigo-600/5 shadow shadow-violet-500/5 space-y-6 animate-in slide-in-from-bottom-6 duration-500">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles size={20} className="text-violet-500 animate-pulse" />
                    <h3 className="text-base font-extrabold tracking-tight">AI Generated Solution Blueprint</h3>
                  </div>
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 print:hidden">
                    Compiled successfully
                  </span>
                </div>

                {/* Tab buttons */}
                <div className="flex border-b border-zinc-200 dark:border-zinc-800 pb-px gap-1.5 overflow-x-auto pr-1 select-none print:hidden">
                  {["strategy", "architecture", "database", "apis", "business"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveDetailsTab(tab)}
                      className={`py-2 px-3.5 text-xs font-bold border-b-2 transition-all cursor-pointer capitalize flex-shrink-0 ${
                        activeDetailsTab === tab
                          ? "border-violet-500 text-violet-600 dark:text-violet-400 font-extrabold"
                          : "border-transparent text-zinc-400 hover:text-zinc-705 dark:hover:text-zinc-300"
                      }`}
                    >
                      {tab === "strategy" ? "Strategy" : tab === "architecture" ? "Architecture" : tab === "database" ? "Database" : tab === "apis" ? "APIs" : "Timeline"}
                    </button>
                  ))}
                </div>

                {/* TAB 1: STRATEGY */}
                <div className={`${activeDetailsTab === "strategy" ? "block" : "hidden"} print:block space-y-4 print:break-avoid`}>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">AI Solution Strategy</h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                      {problem.aiSolution}
                    </p>
                  </div>
                  <div className="space-y-1.5 pt-2">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Key Features Checklist</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {problem.keyFeatures.map((feat) => (
                        <div key={feat} className="flex gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 items-start">
                          <span className="text-emerald-500">✔</span>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* TAB 2: ARCHITECTURE */}
                <div className={`${activeDetailsTab === "architecture" ? "block" : "hidden"} print:block space-y-4 print:break-avoid`}>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Recommended Tech Stack</h4>
                    <div className="flex flex-wrap gap-2">
                      {problem.techStack.map((tech) => (
                        <span key={tech} className="px-2.5 py-1 bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-semibold font-mono text-zinc-600 dark:text-zinc-400">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">System Architecture Design</h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium bg-zinc-50 dark:bg-zinc-950/40 p-4 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50">
                      {problem.systemArchitecture || 
                       "Traces client actions from the Next.js frontend, routing via FastAPI serverless gateway endpoints to model instances (Gemini AI Studio integration). Implements robust Redis cache layers and server side Firestore document sync loops."}
                    </p>
                  </div>
                </div>

                {/* TAB 3: DATABASE */}
                <div className={`${activeDetailsTab === "database" ? "block" : "hidden"} print:block space-y-4 print:break-avoid`}>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-mono">Database Schema Design</h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium bg-zinc-50 dark:bg-zinc-950/40 p-4 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 font-mono whitespace-pre-line">
                      {problem.databaseDesign || 
                       `// Recommended Firestore Collections & Indexes:
                       1. users: { id: string, email: string, displayName: string, role: string, credits: number }
                       2. problems: { id: string, title: string, problemStatement: string, category: string, difficulty: string, techStack: string[] }
                       3. savedProblems: { id: string, userId: string, problemId: string, savedAt: timestamp, status: string }
                       4. searchHistory: { id: string, userId: string, query: string, searchedAt: timestamp }`}
                    </p>
                  </div>
                </div>

                {/* TAB 4: APIS */}
                <div className={`${activeDetailsTab === "apis" ? "block" : "hidden"} print:block space-y-4 print:break-avoid`}>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-mono">REST API Endpoints Specifications</h4>
                    <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-zinc-50 dark:bg-zinc-900 text-zinc-400 font-mono">
                          <tr>
                            <th className="px-4 py-2">Method</th>
                            <th className="px-4 py-2">Endpoint</th>
                            <th className="px-4 py-2">Action / Response description</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-medium">
                          {problem.apis && problem.apis.length > 0 ? (
                            problem.apis.map((api, idx) => (
                              <tr key={idx} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20">
                                <td className="px-4 py-2.5 font-bold">
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                                    api.method === "GET" ? "bg-blue-500/10 text-blue-600" :
                                    api.method === "POST" ? "bg-emerald-500/10 text-emerald-600" :
                                    "bg-amber-500/10 text-amber-600"
                                  }`}>
                                    {api.method}
                                  </span>
                                </td>
                                <td className="px-4 py-2.5 font-mono text-violet-600 dark:text-violet-400">{api.path}</td>
                                <td className="px-4 py-2.5 text-zinc-500">{api.description}</td>
                              </tr>
                            ))
                          ) : (
                            <>
                              <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20">
                                <td className="px-4 py-2.5 font-bold"><span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-600">POST</span></td>
                                <td className="px-4 py-2.5 font-mono text-violet-600 dark:text-violet-400">/api/blueprint/generate</td>
                                <td className="px-4 py-2.5 text-zinc-500">Collects user goal and outputs model generated structural roadmap JSON.</td>
                              </tr>
                              <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/20">
                                <td className="px-4 py-2.5 font-bold"><span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-600">GET</span></td>
                                <td className="px-4 py-2.5 font-mono text-violet-600 dark:text-violet-400">/api/blueprints/category</td>
                                <td className="px-4 py-2.5 text-zinc-500">Queries database problems collection by active industry categories.</td>
                              </tr>
                            </>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* TAB 5: BUSINESS & TIMELINE */}
                <div className={`${activeDetailsTab === "business" ? "block" : "hidden"} print:block space-y-4 print:break-avoid`}>
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Sprint Development Milestones</h4>
                    <div className="space-y-3.5">
                      {problem.milestones.map((milestone, idx) => (
                        <div key={milestone.id} className="flex gap-3 items-start text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                          <span className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold font-mono flex-shrink-0">
                            {idx + 1}
                          </span>
                          <div>
                            <h5 className="font-bold text-zinc-800 dark:text-zinc-200">{milestone.phase}</h5>
                            <p className="text-[11px] text-zinc-500 leading-normal mt-0.5">{milestone.task}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2.5">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Monetization & Market Potential</h4>
                    <ul className="list-disc pl-5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 space-y-1">
                      {problem.monetization.map((m) => (
                        <li key={m} className="leading-relaxed">{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* RIGHT COLUMN: Sidebar stats & actions (Span 4) */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* 1. Core Actions panel */}
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                Blueprint Actions
              </h3>
              
              {/* Generate Solution */}
              <button
                onClick={handleGenerateAiSolution}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm font-bold shadow-md shadow-violet-500/10 cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                Regenerate AI Solution
              </button>

              <div className="grid grid-cols-2 gap-3">
                {/* Save Toggle */}
                <button
                  onClick={handleSaveToggle}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    isSaved
                      ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  }`}
                >
                  <Star size={14} className={isSaved ? "fill-amber-500" : ""} />
                  {isSaved ? "Saved" : "Save Draft"}
                </button>

                {/* Share Link */}
                <div className="relative">
                  <button
                    onClick={handleShareClick}
                    className="w-full py-2 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-305 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Share Link
                  </button>
                  {showShareTooltip && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded bg-zinc-900 text-white text-[10px] font-bold whitespace-nowrap shadow-md animate-bounce">
                      Link Copied!
                    </div>
                  )}
                </div>
              </div>

              {/* Export PDF Report */}
              <button
                onClick={handleExportPDF}
                className="w-full py-2.5 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm print:hidden"
              >
                <span>Export PDF Report</span>
                <span>📥</span>
              </button>
            </div>

            {/* 2. Difficulty Level */}
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                Blueprint Difficulty
              </h3>
              <div className="flex items-center gap-2.5">
                <span className={`w-3.5 h-3.5 rounded-full ${
                  problem.difficulty === "Easy" 
                    ? "bg-emerald-500" 
                    : problem.difficulty === "Moderate" 
                    ? "bg-violet-500" 
                    : "bg-rose-500"
                }`} />
                <span className="text-sm font-bold">{problem.difficulty} level project</span>
              </div>
            </div>

            {/* 3. SDG impact targets */}
            {problem.sdgGoals && problem.sdgGoals.length > 0 && (
              <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                  UN SDG Goal Alignment
                </h3>
                <div className="flex flex-col gap-2">
                  {problem.sdgGoals.map((sdg) => (
                    <div
                      key={sdg}
                      className="p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2"
                    >
                      <Star size={12} className="fill-emerald-500/10 flex-shrink-0" />
                      <span>{sdg}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Technologies list */}
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                Target Technologies
              </h3>
              <div className="flex flex-wrap gap-2">
                {problem.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-bold text-zinc-600 dark:text-zinc-400 font-mono"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

          </aside>

        </div>

        {/* Browser print settings for PDF exports */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            @page {
              margin: 2.5cm 2cm;
              size: A4;
            }
            body {
              background: white !important;
              color: #111827 !important;
              font-size: 11pt !important;
              line-height: 1.6 !important;
            }
            header, nav, footer, aside, button, .print\\:hidden {
              display: none !important;
            }
            main {
              padding: 0 !important;
              max-width: 100% !important;
              margin: 0 !important;
              background: transparent !important;
            }
            /* Reset cards to clean text blocks */
            .rounded-2xl, .p-6, .p-5, .p-4 {
              border: none !important;
              background: transparent !important;
              padding: 0 !important;
              margin-bottom: 2rem !important;
              box-shadow: none !important;
            }
            /* Tab layouts display sequentially */
            .print\\:block {
              display: block !important;
              visibility: visible !important;
            }
            .print\\:break-avoid {
              page-break-inside: avoid;
            }
            /* Section spacing & headings styling */
            h3, h4 {
              color: #1f2937 !important;
              border-bottom: 1px solid #e5e7eb !important;
              padding-bottom: 0.5rem !important;
              margin-top: 1.5rem !important;
              margin-bottom: 0.75rem !important;
              page-break-after: avoid;
            }
            ul, ol, table {
              page-break-inside: avoid;
            }
          }
        `}} />

      </main>

      <Footer />
    </div>
  );
}
