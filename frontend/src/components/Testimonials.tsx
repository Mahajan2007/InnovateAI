import React from "react";
import { Star } from "./Icons";

export default function Testimonials() {
  const reviews = [
    {
      name: "Alex Rivera",
      role: "Hackathon Competitor • MIT CS '27",
      avatarBg: "bg-gradient-to-tr from-violet-400 to-indigo-500",
      review: "InnovateAI saved us 4 hours of brainstorming during a 36-hour hackathon. We selected EdTech, generated the LexiLearn gaze-tracking blueprint, and won the Grand Prize! The recommended architecture was solid."
    },
    {
      name: "Sarah Chen",
      role: "Co-Founder • GreenStack",
      avatarBg: "bg-gradient-to-tr from-emerald-400 to-teal-500",
      review: "We used the ClimateTech module to map out our MVP's sensor aggregation pipeline. The step-by-step dev sprints and vector database advice saved us weeks of research. A must-use for early-stage builders."
    },
    {
      name: "Dr. Marcus Vance",
      role: "Research Director • AI Lab",
      avatarBg: "bg-gradient-to-tr from-rose-400 to-orange-500",
      review: "Perfect for isolating high-impact, real-world problems. Most developer tools focus on code generation; InnovateAI excels at the conceptual design and architecture alignment phase."
    }
  ];

  return (
    <section id="testimonials" className="py-20 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 border-t border-zinc-100 dark:border-zinc-900/60 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            Developer Praise
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Approved by hackers and builders worldwide
          </h3>
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            Read how students, founders, and engineers utilize InnovateAI to accelerate project launches.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border border-zinc-100 dark:border-zinc-900 bg-zinc-50/30 dark:bg-zinc-900/20 shadow-sm flex flex-col justify-between space-y-6 hover:scale-[1.01] transition-transform duration-300"
            >
              <div className="space-y-4">
                {/* Stars */}
                <div className="flex gap-1 text-amber-500">
                  <Star /><Star /><Star /><Star /><Star />
                </div>
                
                {/* Quote */}
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium">
                  &ldquo;{review.review}&rdquo;
                </p>
              </div>

              {/* User Bio */}
              <div className="flex items-center gap-3.5 pt-4 border-t border-zinc-100 dark:border-zinc-900/80">
                {/* Faux Avatar */}
                <div className={`w-10 h-10 rounded-xl ${review.avatarBg} text-white font-bold flex items-center justify-center text-sm shadow-sm`}>
                  {review.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
                    {review.name}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                    {review.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
