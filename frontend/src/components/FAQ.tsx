"use client";

import React, { useState } from "react";
import { ChevronDown } from "./Icons";

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const faqs = [
    {
      question: "Is InnovateAI free to use?",
      answer: "Yes, the basic blueprint builder is 100% free for students, developers, and hackathon competitors. Premium credit limits and team spaces can be unlocked in later updates."
    },
    {
      question: "Which AI models power the blueprint generation?",
      answer: "We leverage Google's Gemini models (specifically gemini-1.5-flash) via secure Next.js API routing. This guarantees high-speed, structured JSON outputs matching our strict schemas."
    },
    {
      question: "Can I export the blueprints to other platforms?",
      answer: "Absolutely. You can copy blueprints directly as Markdown to insert into GitHub READMEs, or export them as structured JSON files for developer code tools."
    },
    {
      question: "Do you store the generated blueprints?",
      answer: "When using the landing page sandbox, files are stored temporarily. Authenticated users can save blueprints permanently to their private Google Firestore catalog."
    },
    {
      question: "Can I customize the tech stack recommendations?",
      answer: "Yes! In the advanced generator tool, you can input seed keywords, specify preferred databases, or toggle backend languages (e.g., Python vs Node.js) to align with your team's skills."
    }
  ];

  const handleToggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-20 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 border-t border-zinc-100 dark:border-zinc-900/60 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            Common Inquiries
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Frequently Asked Questions
          </h3>
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            Everything you need to know about the InnovateAI mentoring platform.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-900/30 overflow-hidden shadow-sm transition-all duration-300"
              >
                <button
                  onClick={() => handleToggle(idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-bold text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors focus:outline-none cursor-pointer"
                >
                  <span className="text-sm sm:text-base pr-4">{faq.question}</span>
                  <ChevronDown
                    size={20}
                    className={`text-zinc-400 dark:text-zinc-500 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-violet-500" : ""
                    }`}
                  />
                </button>
                
                {/* Expandable answer panel */}
                <div
                  className={`transition-all duration-300 ease-in-out ${
                    isOpen ? "max-h-48 border-t border-zinc-100 dark:border-zinc-800" : "max-h-0"
                  } overflow-hidden`}
                >
                  <div className="p-6 text-sm text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
                    {faq.answer}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
