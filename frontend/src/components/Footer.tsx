import React from "react";
import { Brain, Github, Sparkles } from "./Icons";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        
        {/* Footer Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow shadow-violet-500/10">
                <Brain size={18} />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                Innovate<span className="text-violet-500">AI</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed max-w-sm font-medium text-zinc-500 dark:text-zinc-400">
              The AI Innovation Mentor bridging the gap between raw hackathon ideas and production-ready system architectures.
            </p>
            <div className="flex gap-4">
              <a
                href="https://github.com/admin/InnovateAI"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 transition-colors cursor-pointer"
                aria-label="GitHub Repository"
              >
                <Github size={18} />
              </a>
            </div>
          </div>

          {/* Links Cols */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-300 font-mono">
              Product
            </h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li><a href="#features" className="hover:text-violet-500 transition-colors">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-violet-500 transition-colors">How it Works</a></li>
              <li><a href="#demo" className="hover:text-violet-500 transition-colors">Sandbox Demo</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-300 font-mono">
              Resources
            </h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li><a href="#faq" className="hover:text-violet-500 transition-colors">FAQ</a></li>
              <li><a href="https://nextjs.org/docs" target="_blank" rel="noreferrer" className="hover:text-violet-500 transition-colors">Next.js Docs</a></li>
              <li><a href="https://firebase.google.com/docs" target="_blank" rel="noreferrer" className="hover:text-violet-500 transition-colors">Firebase SDK</a></li>
            </ul>
          </div>

          {/* Newsletter / CTA */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-300 font-mono">
              Updates
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
              Subscribe to receive new prompt blueprints and hackathon checklists.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="developer@email.com"
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-1 focus:ring-violet-500 outline-none"
              />
              <button className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow shadow-violet-500/10 hover:shadow-md cursor-pointer flex items-center justify-center">
                <Sparkles size={14} />
              </button>
            </div>
          </div>

        </div>

        {/* Footer Bottom */}
        <div className="mt-12 pt-8 border-t border-zinc-200/50 dark:border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <p>© {currentYear} InnovateAI. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-zinc-800 dark:hover:text-zinc-200">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-800 dark:hover:text-zinc-200">Terms of Service</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
