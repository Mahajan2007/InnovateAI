"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Shield, Users, Lightbulb, Activity, Trash, Sparkles, AlertTriangle } from "@/components/Icons";

interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  credits: number;
  joinedAt: string;
}

interface AdminProblem {
  id: string;
  title: string;
  categoryLabel: string;
  savesCount: number;
  creatorId: string;
  isSpam: boolean;
}

const INITIAL_USERS: AdminUser[] = [
  { id: "u1", email: "alex.rivera@mit.edu", displayName: "Alex Rivera", role: "student", credits: 10, joinedAt: "2026-07-01" },
  { id: "u2", email: "elena.rostova@stanford.edu", displayName: "Elena Rostova", role: "researcher", credits: 25, joinedAt: "2026-07-02" },
  { id: "u3", email: "sarah.connor@cyber.io", displayName: "Sarah Connor", role: "startup", credits: 50, joinedAt: "2026-07-04" },
  { id: "u4", email: "spammy.mcspam@junk.com", displayName: "Spam Profile", role: "student", credits: 0, joinedAt: "2026-07-07" },
];

const INITIAL_PROBLEMS: AdminProblem[] = [
  { id: "mock_prob_aquashield", title: "AquaShield AI Sensor Mesh", categoryLabel: "ClimateTech", savesCount: 38, creatorId: "ai-mentor", isSpam: false },
  { id: "mock_prob_sugasense", title: "SugaSense Predict CGM Predictor", categoryLabel: "HealthTech", savesCount: 54, creatorId: "ai-mentor", isSpam: false },
  { id: "spam_prob_1", title: "BUY CHEAP BTC IMMEDIATELY!!!", categoryLabel: "DeFi & Web3", savesCount: 0, creatorId: "u4", isSpam: true },
  { id: "spam_prob_2", title: "Click this link to win free tickets!", categoryLabel: "EdTech", savesCount: 0, creatorId: "u4", isSpam: true },
];

export default function AdminPanelPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Admin access validation
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/admin");
    }
  }, [user, authLoading, router]);

  // Tab controllers
  const [activeTab, setActiveTab] = useState<"stats" | "users" | "problems" | "ai">("stats");

  // Admin state managers
  const [usersList, setUsersList] = useState<AdminUser[]>(INITIAL_USERS);
  const [problemsList, setProblemsList] = useState<AdminProblem[]>(INITIAL_PROBLEMS);
  const [categories, setCategories] = useState<string[]>(["ClimateTech", "HealthTech", "EdTech", "DeFi & Web3"]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [spamDeletedCount, setSpamDeletedCount] = useState(0);

  // Stats values
  const aiUsageStats = {
    promptCount: 3420,
    tokensConsumed: 124000,
    activeSubscribers: 415,
  };

  // Action methods
  const handleIncreaseCredits = (userId: string) => {
    setUsersList(prev =>
      prev.map(u => (u.id === userId ? { ...u, credits: u.credits + 10 } : u))
    );
  };

  const handleToggleUserRole = (userId: string) => {
    setUsersList(prev =>
      prev.map(u => {
        if (u.id === userId) {
          const nextRole = u.role === "admin" ? "student" : "admin";
          return { ...u, role: nextRole };
        }
        return u;
      })
    );
  };

  const handleDeleteUser = (userId: string) => {
    setUsersList(prev => prev.filter(u => u.id !== userId));
  };

  const handleDeleteProblem = (probId: string) => {
    setProblemsList(prev => prev.filter(p => p.id !== probId));
  };

  const handleDeleteSpamProblems = () => {
    const spamItems = problemsList.filter(p => p.isSpam);
    setProblemsList(prev => prev.filter(p => !p.isSpam));
    setSpamDeletedCount(prev => prev + spamItems.length);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim() && !categories.includes(newCategoryName.trim())) {
      setCategories(prev => [...prev, newCategoryName.trim()]);
      setNewCategoryName("");
    }
  };

  // Guard loading or access validation rendering
  if (authLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-zinc-500 animate-pulse">Authorizing administrator session...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400">
        <Navbar />
        <main className="flex-grow flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Permission Denied</h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-medium">
              Only system administrators have permissions to access the admin panel. Your current role is registered as <span className="font-bold text-violet-600 uppercase">{user?.role}</span>.
            </p>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-all cursor-pointer shadow-sm w-full"
            >
              Return to User Dashboard
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-400 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-violet-500/25 bg-violet-500/5 text-violet-600 dark:text-violet-400 text-xs font-bold mb-2">
              <Shield size={12} />
              <span>Admin Management Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">System Operations Control</h1>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleDeleteSpamProblems}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow"
            >
              <Trash size={12} />
              <span>Flush Spam Statements</span>
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 pb-px overflow-x-auto gap-2">
          {[
            { key: "stats", label: "Dashboard Statistics", icon: Activity },
            { key: "users", label: "Manage Users", icon: Users },
            { key: "problems", label: "Problems & Categories", icon: Lightbulb },
            { key: "ai", label: "AI Usage logs", icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as "stats" | "users" | "problems" | "ai")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === tab.key
                    ? "border-violet-500 text-violet-600 dark:text-violet-400 font-extrabold"
                    : "border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-250"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT: 1. Dashboard Statistics & Analytics */}
        {activeTab === "stats" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Counters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-extrabold text-zinc-400 dark:text-zinc-500">Registered Users</span>
                <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{usersList.length * 310}</p>
                <span className="text-[9px] text-emerald-500 font-bold font-mono">+12% vs last month</span>
              </div>
              <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-extrabold text-zinc-400 dark:text-zinc-500">Active Blueprints</span>
                <p className="text-2xl font-black text-zinc-900 dark:text-zinc-100">{problemsList.length * 135}</p>
                <span className="text-[9px] text-emerald-500 font-bold font-mono">+8% vs last week</span>
              </div>
              <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-extrabold text-zinc-400 dark:text-zinc-500">Spam Blocks Incurred</span>
                <p className="text-2xl font-black text-zinc-950 dark:text-zinc-100">{spamDeletedCount}</p>
                <span className="text-[9px] text-zinc-400 font-bold font-mono">Real-time dynamic cleanup active</span>
              </div>
            </div>

            {/* Responsive SVG Chart: Platform Analytics */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 shadow-sm space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                  Weekly API Operations Token Load
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">Global prompt/response telemetry logs inside Sandbox</p>
              </div>

              <div className="relative w-full h-44 border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-xl overflow-visible p-2">
                <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                  <line x1="0" y1="30" x2="500" y2="30" stroke="currentColor" strokeDasharray="3 3" className="text-zinc-200 dark:text-zinc-900" />
                  <line x1="0" y1="75" x2="500" y2="75" stroke="currentColor" strokeDasharray="3 3" className="text-zinc-200 dark:text-zinc-900" />
                  <line x1="0" y1="120" x2="500" y2="120" stroke="currentColor" strokeDasharray="3 3" className="text-zinc-200 dark:text-zinc-900" />

                  <defs>
                    <linearGradient id="admin-area-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(124, 58, 237)" stopOpacity="0.2"/>
                      <stop offset="100%" stopColor="rgb(124, 58, 237)" stopOpacity="0"/>
                    </linearGradient>
                  </defs>

                  <polygon points="0,150 83,110 166,60 249,130 332,45 415,95 500,15 500,150" fill="url(#admin-area-grad)" />
                  <polyline fill="none" stroke="rgb(124, 58, 237)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points="0,110 83,110 166,60 249,130 332,45 415,95 500,15" />
                </svg>
                <div className="flex justify-between items-center text-[9px] font-bold font-mono text-zinc-400 mt-2 px-1">
                  <span>WEEK 24</span>
                  <span>WEEK 25</span>
                  <span>WEEK 26</span>
                  <span>WEEK 27</span>
                  <span>WEEK 28 (CURRENT)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT: 2. Manage Users */}
        {activeTab === "users" && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden animate-in fade-in duration-200">
            <div className="p-5 border-b border-zinc-150 dark:border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Active Users Cohort</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Manage user credentials, allocate energy credits, and grant administrator permissions.</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-250 dark:border-zinc-800 text-zinc-500 font-extrabold uppercase font-mono tracking-wider">
                    <th className="p-4">User Info</th>
                    <th className="p-4">Role Status</th>
                    <th className="p-4 text-center">Energy Credits</th>
                    <th className="p-4">Joined Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 font-medium">
                  {usersList.map((usr) => (
                    <tr key={usr.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20 transition-colors">
                      <td className="p-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-zinc-900 dark:text-zinc-100">{usr.displayName}</p>
                          <p className="text-[10px] text-zinc-450 dark:text-zinc-500">{usr.email}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide border ${
                          usr.role === "admin"
                            ? "bg-violet-500/10 border-violet-500/20 text-violet-600 dark:text-violet-400"
                            : "bg-zinc-100 border-zinc-200 dark:border-zinc-800 text-zinc-650 dark:text-zinc-450"
                        }`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="p-4 text-center font-bold text-zinc-800 dark:text-zinc-200">
                        {usr.credits}
                      </td>
                      <td className="p-4 text-zinc-400 font-mono text-[10px]">{usr.joinedAt}</td>
                      <td className="p-4 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => handleIncreaseCredits(usr.id)}
                            className="px-2.5 py-1 rounded bg-violet-600/10 hover:bg-violet-600/20 text-violet-600 dark:text-violet-400 font-extrabold text-[10px] cursor-pointer"
                          >
                            +10 Credits
                          </button>
                          <button
                            onClick={() => handleToggleUserRole(usr.id)}
                            className="px-2.5 py-1 rounded border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-950 text-zinc-700 dark:text-zinc-300 font-bold text-[10px] cursor-pointer"
                          >
                            Toggle Role
                          </button>
                          {usr.id !== "mock_user_admin" && (
                            <button
                              onClick={() => handleDeleteUser(usr.id)}
                              className="p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB CONTENT: 3. Manage Problems & Categories */}
        {activeTab === "problems" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-200">
            {/* Left: Problems list (Span 8) */}
            <div className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Problem Statements Index</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">Moderate generated statements and filter spam contents.</p>
                </div>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {problemsList.map((prob) => (
                  <div key={prob.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="space-y-1 text-left">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 leading-tight">
                          {prob.title}
                        </h4>
                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-950 text-zinc-500 border border-zinc-200 dark:border-zinc-800">
                          {prob.categoryLabel}
                        </span>
                        {prob.isSpam && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 border border-rose-500/15">
                            Spam
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-400 font-medium font-mono">
                        Saved: {prob.savesCount} times • Creator ID: {prob.creatorId}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteProblem(prob.id)}
                      className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer flex-shrink-0"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Category panel (Span 4) */}
            <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-5">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Active Domains</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Manage domain categories used for filtering blueprint feeds.</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-bold text-zinc-650 dark:text-zinc-300"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {/* Add category form */}
              <form onSubmit={handleAddCategory} className="space-y-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Create Domain</label>
                  <input
                    type="text"
                    placeholder="e.g. BioTech"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-medium focus:ring-1 focus:ring-violet-500 outline-none text-zinc-800 dark:text-zinc-200"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Add Domain Category
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB CONTENT: 4. AI Usage Logs */}
        {activeTab === "ai" && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden animate-in fade-in duration-200">
            <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">API Usage telemetry logs</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Real-time logs monitoring Gemini model inquiries.</p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-200/50 dark:border-zinc-800/50">
                  <span className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">Prompts Sent</span>
                  <span className="text-lg font-black text-violet-600 dark:text-violet-400">{aiUsageStats.promptCount}</span>
                </div>
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-200/50 dark:border-zinc-800/50">
                  <span className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">Tokens Ingested</span>
                  <span className="text-lg font-black text-violet-600 dark:text-violet-400">124k</span>
                </div>
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-200/50 dark:border-zinc-800/50">
                  <span className="text-[9px] uppercase font-bold text-zinc-400 block mb-1">Monthly Billing</span>
                  <span className="text-lg font-black text-violet-600 dark:text-violet-400">$3.42</span>
                </div>
              </div>

              {/* Logs output */}
              <div className="space-y-3 pt-3">
                <span className="text-[10px] uppercase font-extrabold text-zinc-400 block">AI Transaction Ledger</span>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-mono space-y-2 max-h-[220px] overflow-y-auto pr-1 text-zinc-600 dark:text-zinc-400">
                  <div>[2026-07-08 17:09] API CALL (gemini-1.5-flash): User mock_user_alex requested blueprint. Ingested 234 tokens. Result: SUCCESS.</div>
                  <div>[2026-07-08 17:06] API CALL (gemini-1.5-flash): User mock_user_alex requested sprint schedule. Ingested 415 tokens. Result: SUCCESS.</div>
                  <div>[2026-07-08 16:54] API CALL (gemini-1.5-flash): User mock_user_alex requested team pairing. Ingested 180 tokens. Result: SUCCESS.</div>
                  <div>[2026-07-08 16:32] API CALL (gemini-1.5-flash): User elena.rostova requested custom audit analysis. Ingested 312 tokens. Result: SUCCESS.</div>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
