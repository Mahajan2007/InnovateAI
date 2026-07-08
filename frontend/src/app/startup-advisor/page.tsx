"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Brain, Sparkles, Check, ArrowRight, Shield, Rocket, Users, Lightbulb } from "@/components/Icons";

interface Competitor {
  name: string;
  advantage: string;
}

interface SWOT {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

interface StartupAdviceResponse {
  businessModel: string;
  revenueStreams: string[];
  targetCustomers: string[];
  competitors: Competitor[];
  swot: SWOT;
  goToMarket: string[];
  investmentReadiness: string;
  pitchSummary: string;
  startupScore: number;
}

const INDUSTRIES = [
  "HealthTech",
  "ClimateTech",
  "DeFi & Web3",
  "EdTech",
  "Other",
];

const STATUS_MESSAGES = [
  "Mapping competitor listings & market metrics...",
  "Drafting SWOT viability quadrants...",
  "Formulating B2B SaaS pricing tiers...",
  "Calculating investment readiness indicators...",
];

export default function StartupAdvisorPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/startup-advisor");
    }
  }, [user, authLoading, router]);

  // Input states
  const [idea, setIdea] = useState("");
  const [industry, setIndustry] = useState("HealthTech");
  const [targetAudience, setTargetAudience] = useState("");

  // Flow states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [advice, setAdvice] = useState<StartupAdviceResponse | null>(null);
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
    setAdvice(null);

    try {
      const res = await fetch("/api/startup-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          industry,
          targetAudience,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate business advice.");
      }

      const data: StartupAdviceResponse = await res.json();
      setAdvice(data);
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

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Title Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/20 bg-violet-500/5 text-violet-600 dark:text-violet-400 text-xs font-bold shadow-sm">
            <Rocket size={14} />
            <span>AI Venture Strategist</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-650 dark:from-zinc-50 dark:via-zinc-200 dark:to-zinc-400">
            AI Startup Business Advisor
          </h1>
          <p className="text-sm sm:text-base text-zinc-550 dark:text-zinc-400 font-medium leading-relaxed">
            Evaluate your business strategy, formulate monetization models, map competitor advantages, and track SWOT risks. Our AI mentor scores your viability and structures a go-to-market plan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left panel: Input Idea Form */}
          <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mb-5 flex items-center gap-2">
              <Brain size={18} className="text-violet-500" />
              Configure Venture
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Target Industry */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Target Industry *
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none cursor-pointer text-zinc-800 dark:text-zinc-250 font-semibold"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              {/* Startup Idea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Startup Idea *
                </label>
                <textarea
                  required
                  placeholder="e.g. An AI-powered dashboard that aggregates water quality sensors and alerts fishermen in real time about impending algal blooms."
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  rows={5}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none leading-relaxed resize-none text-zinc-800 dark:text-zinc-250 font-medium"
                />
              </div>

              {/* Target Audience */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Target Audience
                </label>
                <input
                  type="text"
                  placeholder="e.g. Small-scale coastal fisheries, aquaculture managers"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-250 font-medium"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 rounded-xl text-xs text-red-655 dark:text-red-400 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <span>Get Strategic Advice</span>
                <ArrowRight size={14} />
              </button>
            </form>
          </div>

          {/* Right panel: Advice dashboard */}
          <div className="lg:col-span-8 space-y-6">
            {/* Loading state */}
            {loading && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-6 shadow-sm min-h-[500px]">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
                  <Rocket size={24} className="text-violet-500 animate-pulse" />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Consulting VC Strategists...</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed font-semibold animate-pulse">
                    {STATUS_MESSAGES[statusIdx]}
                  </p>
                </div>
              </div>
            )}

            {/* Empty state */}
            {!loading && !advice && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-6 shadow-sm min-h-[500px]">
                <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-950 text-zinc-400">
                  <Rocket size={32} />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Venture Architecture</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                    Submit your project idea on the left. The AI Startup Advisor will run a SWOT matrix check, calculate pricing tiers, evaluate competitor gaps, score investment viability, and compose an elevator pitch.
                  </p>
                </div>
              </div>
            )}

            {/* Advice Results Dashboard */}
            {!loading && advice && (
              <div className="space-y-6 animate-in fade-in duration-200">
                
                {/* Viability Score & Pitch Header Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Pitch Summary (Span 8) */}
                  <div className="md:col-span-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                        <Sparkles size={14} className="text-violet-500 animate-pulse" />
                        Elevator Pitch Summary
                      </h3>
                      <p className="text-xs text-zinc-650 dark:text-zinc-300 leading-relaxed font-medium">
                        {advice.pitchSummary}
                      </p>
                    </div>
                  </div>

                  {/* Startup Score (Span 4) */}
                  <div className="md:col-span-4 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-2xl p-6 text-white text-center flex flex-col items-center justify-center gap-3 shadow-md">
                    <span className="text-[10px] uppercase font-extrabold tracking-widest text-violet-200">Viability Index</span>
                    <div className="relative w-20 h-20 flex items-center justify-center rounded-full bg-white/10 border-4 border-white/20 shadow-inner">
                      <span className="text-2xl font-black">{advice.startupScore}%</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/20">
                      {advice.startupScore >= 85 ? "High Fundability" : "Growth Potential"}
                    </span>
                  </div>
                </div>

                {/* SWOT Analysis 4-Quadrant Grid */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <Shield size={14} className="text-violet-500" />
                    SWOT Risk Analysis
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Strengths */}
                    <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-2">
                      <h4 className="text-[11px] font-extrabold uppercase text-emerald-600 dark:text-emerald-400 font-mono">Strengths</h4>
                      <ul className="space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-semibold list-disc list-inside">
                        {advice.swot.strengths.map((str, idx) => <li key={idx}>{str}</li>)}
                      </ul>
                    </div>
                    {/* Weaknesses */}
                    <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-2">
                      <h4 className="text-[11px] font-extrabold uppercase text-amber-600 dark:text-amber-400 font-mono">Weaknesses</h4>
                      <ul className="space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-semibold list-disc list-inside">
                        {advice.swot.weaknesses.map((w, idx) => <li key={idx}>{w}</li>)}
                      </ul>
                    </div>
                    {/* Opportunities */}
                    <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 space-y-2">
                      <h4 className="text-[11px] font-extrabold uppercase text-blue-600 dark:text-blue-400 font-mono">Opportunities</h4>
                      <ul className="space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-semibold list-disc list-inside">
                        {advice.swot.opportunities.map((o, idx) => <li key={idx}>{o}</li>)}
                      </ul>
                    </div>
                    {/* Threats */}
                    <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 space-y-2">
                      <h4 className="text-[11px] font-extrabold uppercase text-rose-600 dark:text-rose-400 font-mono">Threats</h4>
                      <ul className="space-y-1 text-[11px] text-zinc-700 dark:text-zinc-300 font-semibold list-disc list-inside">
                        {advice.swot.threats.map((t, idx) => <li key={idx}>{t}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Business Model & Revenue Streams */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Business Model */}
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Brain size={14} className="text-violet-500" />
                      Business Model
                    </h3>
                    <p className="text-xs text-zinc-650 dark:text-zinc-300 leading-relaxed font-semibold bg-zinc-50 dark:bg-zinc-950/40 p-4 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50">
                      {advice.businessModel}
                    </p>
                  </div>

                  {/* Revenue Streams */}
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Lightbulb size={14} className="text-violet-500" />
                      Revenue Channels
                    </h3>
                    <ul className="space-y-2">
                      {advice.revenueStreams.map((stream, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-zinc-650 dark:text-zinc-355 font-semibold">
                          <span className="mt-1 flex-shrink-0 w-3.5 h-3.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                            <Check size={8} />
                          </span>
                          <span className="leading-relaxed">{stream}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Competitors & Target Segments */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <Users size={14} className="text-violet-500" />
                    Market Defensibility & Target Customers
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Target Customers list */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-extrabold text-zinc-400">Target Core Segments</span>
                      <div className="flex flex-wrap gap-2">
                        {advice.targetCustomers.map((cust, idx) => (
                          <span key={idx} className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-950 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 border border-zinc-200/50 dark:border-zinc-800/50">
                            {cust}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Competitors List */}
                    <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800/60 pt-4">
                      <span className="text-[10px] uppercase font-extrabold text-zinc-400 block mb-1">Competitors Gaps & Advantages</span>
                      <div className="space-y-3">
                        {advice.competitors.map((comp, idx) => (
                          <div key={idx} className="p-3 bg-zinc-50 dark:bg-zinc-950/40 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 text-left space-y-1">
                            <h4 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">{comp.name}</h4>
                            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed font-semibold">
                              <span className="font-extrabold text-violet-600 dark:text-violet-400 uppercase tracking-widest text-[9px]">Advantage:</span> {comp.advantage}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* GTM & Investment Readiness */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm space-y-5">
                  {/* Go to Market */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Rocket size={14} className="text-violet-500" />
                      Go-To-Market Strategy
                    </h3>
                    <ul className="space-y-2">
                      {advice.goToMarket.map((strategy, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-zinc-650 dark:text-zinc-300 font-semibold leading-relaxed">
                          <span className="mt-1 font-mono font-bold text-violet-600 dark:text-violet-400 text-xs">0{idx + 1}.</span>
                          <span>{strategy}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Investment Readiness */}
                  <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800/65 pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-violet-500 animate-pulse" />
                      Fundability & Capital Viability
                    </h3>
                    <p className="text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed font-medium bg-violet-500/5 border border-violet-500/10 p-4 rounded-xl">
                      {advice.investmentReadiness}
                    </p>
                  </div>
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
