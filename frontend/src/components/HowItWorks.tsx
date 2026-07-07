import React from "react";
import { ArrowRight } from "./Icons";

export default function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Define Target Scope",
      description: "Select your industry domain (Sustainability, HealthTech, EdTech, DeFi) and set your target complexity. You can input custom seed ideas or let the AI brainstorm problems independently."
    },
    {
      num: "02",
      title: "Synthesize Blueprint",
      description: "Our Gemini-backed engine acts as a startup mentor: identifying target audience pain points, mapping system architecture, selecting optimal frameworks, and structuring code schemas."
    },
    {
      num: "03",
      title: "Execute Sprints",
      description: "Export the full blueprint as a detailed Markdown specification or JSON structure. Follow the step-by-step development sprint roadmap to initialize your repository and ship."
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 border-t border-zinc-100 dark:border-zinc-900/60 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            WorkFlow Roadmap
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            From raw concept to developer roadmap in 3 steps
          </h3>
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            A structured approach to project bootstrapping designed for hackers, students, and engineers.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8 relative">
          
          {/* Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-[15%] right-[15%] h-0.5 border-t border-dashed border-zinc-300 dark:border-zinc-800 -z-0 -translate-y-16" />

          {steps.map((step, idx) => (
            <div key={idx} className="relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4 group">
              {/* Number Circle */}
              <div className="relative w-16 h-16 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md flex items-center justify-center text-xl font-extrabold text-violet-600 dark:text-violet-400 group-hover:scale-105 group-hover:border-violet-500 dark:group-hover:border-violet-500 transition-all duration-300 font-mono">
                {step.num}
                {/* Visual pulse glow */}
                <div className="absolute inset-0 rounded-2xl bg-violet-500/0 group-hover:bg-violet-500/5 dark:group-hover:bg-violet-500/10 transition-colors duration-300" />
              </div>
              
              <h4 className="text-lg font-bold text-zinc-800 dark:text-zinc-100 mt-2">
                {step.title}
              </h4>
              
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium max-w-sm">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Action Prompt */}
        <div className="mt-16 text-center">
          <a
            href="#demo"
            className="inline-flex items-center gap-2 text-sm font-bold text-violet-600 dark:text-violet-400 hover:text-violet-500 dark:hover:text-violet-300 transition-colors group cursor-pointer"
          >
            Try the interactive sandbox generator
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

      </div>
    </section>
  );
}
