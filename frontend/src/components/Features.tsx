import React from "react";
import { Lightbulb, Code, Rocket, Shield, Users, Sparkles } from "./Icons";

export default function Features() {
  const features = [
    {
      icon: <Lightbulb size={24} className="text-violet-500" />,
      title: "AI Problem Mentorship",
      description: "Discover verified real-world challenges across healthcare, climate, education, and finance, targeted specifically at user-specified audiences."
    },
    {
      icon: <Code size={24} className="text-indigo-500" />,
      title: "Modular Tech Blueprints",
      description: "Get structured technology stacks tailored to your project complexity, featuring Next.js, FastAPIs, serverless patterns, and database layouts."
    },
    {
      icon: <Rocket size={24} className="text-rose-500" />,
      title: "Development Sprints",
      description: "Step-by-step milestones mapping dependencies, task breakdowns, and initial setups so developers can start coding instantly."
    },
    {
      icon: <Sparkles size={24} className="text-amber-500" />,
      title: "Scaling & Monetization",
      description: "Receive recommendations on pricing models, APIs, and product strategies, allowing hackathon projects to scale into viable startups."
    },
    {
      icon: <Users size={24} className="text-emerald-500" />,
      title: "Interactive Team Collab",
      description: "Share generated blueprints instantly with your hackathon team, export as Markdown, or download structured JSON files."
    },
    {
      icon: <Shield size={24} className="text-blue-500" />,
      title: "IP Security & Auth",
      description: "Secure your generated code structures with Firebase encryption, protecting your intellectual property drafts before public release."
    }
  ];

  return (
    <section id="features" className="py-20 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 border-t border-zinc-100 dark:border-zinc-900/60 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            Platform Capabilities
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Everything you need to ship your next big innovation
          </h3>
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            Stop brainstorming in circles. Our AI Mentor leverages advanced model structuring to turn half-baked concepts into actionable engineering roadmaps.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group p-6 rounded-2xl border border-zinc-100 dark:border-zinc-900 bg-white dark:bg-zinc-900/30 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/60 hover:border-zinc-200 dark:hover:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
            >
              {/* Icon Container */}
              <div className="p-3 w-fit rounded-xl bg-zinc-50 dark:bg-zinc-900 group-hover:bg-white dark:group-hover:bg-zinc-950 border border-zinc-100 dark:border-zinc-950 shadow-inner group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              
              <h4 className="text-lg font-bold text-zinc-800 dark:text-zinc-100 mt-5 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                {feature.title}
              </h4>
              
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2.5 leading-relaxed font-medium">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
