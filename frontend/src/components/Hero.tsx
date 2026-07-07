"use client";

import React, { useState, useEffect } from "react";
import { ArrowRight, Sparkles, Code, Rocket, Lightbulb, Check } from "./Icons";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

type DemoStep = "input" | "generating" | "blueprint";

const LOADING_MESSAGES = [
  "Identifying high-impact problems...",
  "Validating market and target audience pain points...",
  "Selecting optimal modern technology stack...",
  "Structuring modular system architecture...",
  "Drafting step-by-step implementation milestones...",
  "Assembling monetization and scaling vectors...",
];

export default function Hero() {
  const { user } = useAuth();
  const router = useRouter();
  const [demoStep, setDemoStep] = useState<DemoStep>("input");
  const [industry, setIndustry] = useState("ClimateTech");
  const [difficulty, setDifficulty] = useState("Moderate");
  const [seedText, setSeedText] = useState("");
  const [loadingText, setLoadingText] = useState("Identifying high-impact problems...");

  useEffect(() => {
    if (demoStep !== "generating") return;

    let index = 0;
    const interval = setInterval(() => {
      index++;
      if (index < LOADING_MESSAGES.length) {
        setLoadingText(LOADING_MESSAGES[index]);
      }
    }, 850);

    const timeout = setTimeout(() => {
      setDemoStep("blueprint");
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [demoStep]);

  const handleStartDemo = (e: React.FormEvent) => {
    e.preventDefault();
    setDemoStep("generating");
  };

  // Pre-configured mock generated blueprints based on selected industry
  const getMockBlueprint = () => {
    switch (industry) {
      case "ClimateTech":
        return {
          title: "AquaShield AI",
          problem: "Small-scale coastal fisheries struggle to monitor water quality shifts and ocean micro-plastics, leading to ecosystem degradation and high-loss yield cycles.",
          solution: "Deploy edge-AI camera modules on buoys running quantized YOLOv8 models, transmitting plastic density analytics via LoRaWAN to a real-time monitoring dashboard.",
          techStack: ["Next.js", "FastAPI", "PyTorch", "InfluxDB (Time Series)", "Tailwind CSS"],
          milestones: [
            "Quantize YOLOv8 weights for low-power edge microcontrollers.",
            "Establish local LoRaWAN transmission mesh networks.",
            "Deploy Web dashboard with real-time alerting systems."
          ]
        };
      case "HealthTech":
        return {
          title: "SugaSense Predict",
          problem: "Type-2 diabetic patients lack real-time predictive analytics on glycemic index spikes, relying only on static retrospective measurements.",
          solution: "Analyze CGM (Continuous Glucose Monitor) streams using localized LSTM networks, forecasting blood sugar trends 3 hours in advance to recommend food intake adjustments.",
          techStack: ["React Native", "Python Serverless", "TensorFlow", "Firestore Database", "Tailwind CSS"],
          milestones: [
            "Train LSTM network on anonymized continuous bio-streams.",
            "Integrate Bluetooth Low Energy (BLE) sensor sync.",
            "Build notification dispatch systems for hyper/hypo warnings."
          ]
        };
      case "EdTech":
        return {
          title: "LexiLearn Coach",
          problem: "Dyslexic elementary students experience reading exclusion due to generic public school curricula that lack personalized visual text alignment.",
          solution: "Use text-to-speech with visual gaze tracking models. The interface automatically expands line-heights, adjusts color contrasts, and breaks syllables in real-time.",
          techStack: ["Next.js (App Router)", "NestJS", "HuggingFace Transformers", "PostgreSQL", "Tailwind CSS"],
          milestones: [
            "Integrate browser-based gaze-tracking libraries (WebGazer).",
            "Develop font rendering pipeline with adjustable syllable weights.",
            "Build interactive learning cards with voice-recognition grading."
          ]
        };
      default:
        return {
          title: "SecureChain Vault",
          problem: "Decentralized finance (DeFi) users suffer frequent losses due to phishing smart contracts that masquerade as verified protocols.",
          solution: "A browser extension that parses contract transactions in the mempool, runs static analysis (Slither), and flags contract structural anomalies using AI classification.",
          techStack: ["Chrome Extension SDK", "Rust API", "Solidity (Slither)", "Vector Search Database", "Tailwind CSS"],
          milestones: [
            "Develop transaction interception pipeline in Chrome runtime.",
            "Expose Solidity abstract syntax tree (AST) parsers.",
            "Create neural network scoring risk levels."
          ]
        };
    }
  };

  const blueprint = getMockBlueprint();

  return (
    <section className="relative overflow-hidden py-20 lg:py-28 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-violet-500/10 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Text Left (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/20 bg-violet-500/5 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs sm:text-sm font-semibold tracking-wide animate-fade-in">
              <Sparkles size={16} />
              <span>Free Blueprint Builder for Hackathons & Startups</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-500 dark:from-zinc-50 dark:via-zinc-200 dark:to-zinc-500">
              Transform raw ideas into <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400">production blueprints</span>
            </h1>
            
            <p className="text-base sm:text-lg lg:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto lg:mx-0 font-medium">
              InnovateAI is the AI-driven innovation mentor. We map real-world problem statements, outline software architectures, select tech stacks, and detail product roadmaps in seconds.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href={user ? "/search" : "#demo"}
                className="w-full sm:w-auto text-center px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-md shadow-violet-500/15 hover:shadow-lg hover:shadow-violet-500/20 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 group"
              >
                Start Generating
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href="#features"
                className="w-full sm:w-auto text-center px-8 py-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-800 dark:text-zinc-200 font-semibold transition-all cursor-pointer"
              >
                Learn More
              </a>
            </div>

            {/* Quick stats / Social Proof */}
            <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-violet-600 dark:text-violet-400">10k+</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Ideas Generated</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">150+</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Hackathons Won</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">98%</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Success Rate</p>
              </div>
            </div>
          </div>
          
          {/* Interactive Demo Right (lg:col-span-5) */}
          <div id="demo" className="lg:col-span-5 w-full">
            <div className="relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md p-6 shadow-xl dark:shadow-2xl overflow-hidden transition-all duration-300">
              
              {/* Glassmorphic card shine */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl pointer-events-none -z-10" />

              {/* Window header */}
              <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4 mb-6">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-400/80" />
                  <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
                  <span className="w-3 h-3 rounded-full bg-green-400/80" />
                </div>
                <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Sparkles size={12} className="text-violet-500" />
                  innovate-mentor.ai
                </div>
              </div>

              {/* DEMO STEP: INPUT FORM */}
              {demoStep === "input" && (
                <form onSubmit={handleStartDemo} className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Target Industry
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-sm font-medium focus:ring-2 focus:ring-violet-500 outline-none transition-all cursor-pointer"
                    >
                      <option value="ClimateTech">ClimateTech & Sustainability</option>
                      <option value="HealthTech">HealthTech & BioMed</option>
                      <option value="EdTech">EdTech & Accessibility</option>
                      <option value="DeFi">DeFi & Web3 Security</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Blueprint Complexity
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Easy", "Moderate", "Advanced"].map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setDifficulty(level)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                            difficulty === level
                              ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/20"
                              : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Topic Keyword (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., plastic tracking, blood pressure, speech coach..."
                      value={seedText}
                      onChange={(e) => setSeedText(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-sm placeholder-zinc-400 dark:placeholder-zinc-600 focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-violet-500/15 hover:shadow-xl hover:shadow-violet-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    Generate Sandbox Blueprint
                    <Sparkles size={16} />
                  </button>
                </form>
              )}

              {/* DEMO STEP: GENERATING STATUS */}
              {demoStep === "generating" && (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-300">
                  {/* Outer spinning ring */}
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
                    <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin" />
                    <div className="absolute inset-3 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 opacity-80 animate-pulse flex items-center justify-center text-white">
                      <Sparkles size={16} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 font-mono">Generating AI Blueprint...</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto animate-pulse transition-all">
                      {loadingText}
                    </p>
                  </div>

                  {/* Faux compilation steps */}
                  <div className="w-full max-w-xs bg-zinc-100/50 dark:bg-zinc-950/50 rounded-xl p-3 border border-zinc-200/50 dark:border-zinc-900/50 text-[10px] font-mono text-zinc-400 dark:text-zinc-500 space-y-1 text-left">
                    <div className="flex items-center gap-1.5"><span className="text-emerald-500">✔</span> Loaded gemini-1.5-flash-v4</div>
                    <div className="flex items-center gap-1.5"><span className="text-emerald-500">✔</span> Structured JSON schema parsed</div>
                    <div className="flex items-center gap-1.5"><span className="text-violet-500 animate-pulse">●</span> Synthesizing tech dependencies...</div>
                  </div>
                </div>
              )}

              {/* DEMO STEP: GENERATED BLUEPRINT */}
              {demoStep === "blueprint" && (
                <div className="space-y-5 animate-in zoom-in-95 duration-300">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {industry} • {difficulty}
                      </span>
                      <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-50 mt-1">
                        {blueprint.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => setDemoStep("input")}
                      className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:text-violet-500 transition-colors cursor-pointer"
                    >
                      Reset Demo
                    </button>
                  </div>

                  {/* Problem Card */}
                  <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800/80 space-y-1">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 uppercase tracking-wider">
                      <Lightbulb size={12} className="text-amber-500" />
                      Problem Statement
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                      {blueprint.problem}
                    </p>
                  </div>

                  {/* Solution Card */}
                  <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800/80 space-y-1">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 uppercase tracking-wider">
                      <Sparkles size={12} className="text-violet-500" />
                      AI Solution Blueprint
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                      {blueprint.solution}
                    </p>
                  </div>

                  {/* Tech stack tags */}
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 uppercase tracking-wider">
                      <Code size={12} className="text-indigo-500" />
                      Recommended Stack
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {blueprint.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-[11px] font-bold text-zinc-600 dark:text-zinc-300 font-mono"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Roadmap Milestones */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 uppercase tracking-wider">
                      <Rocket size={12} className="text-rose-500" />
                      Milestone Roadmap
                    </h4>
                    <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                      {blueprint.milestones.map((milestone, idx) => (
                        <li key={idx} className="flex gap-2 items-start">
                          <span className="flex-shrink-0 w-4 h-4 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-400 text-[10px] font-bold flex items-center justify-center mt-0.5 font-mono">
                            {idx + 1}
                          </span>
                          <span className="leading-tight">{milestone}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Sign Up CTA banner */}
                  <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-500 font-medium flex items-center gap-1">
                      <Check size={12} className="text-emerald-500" /> Complete blueprint compiled
                    </span>
                    <button 
                      onClick={() => router.push(user ? "/dashboard" : "/signup")}
                      className="px-3.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-all cursor-pointer"
                    >
                      Export Blueprint (Save)
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
