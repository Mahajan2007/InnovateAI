"use client";

import React, { useState } from "react";
import { Brain, Sun, Moon, Menu, X, Monitor } from "./Icons";
import { useTheme } from "./ThemeContext";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { theme, toggleTheme, mounted } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAppView = !!user;

  const navLinks = isAppView
    ? [
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" },
        ...(user?.role === "admin" ? [{ label: "Admin Panel", href: "/admin" }] : []),
        { label: "Team Builder", href: "/team-builder" },
        { label: "Sprint Planner", href: "/sprint-planner" },
        { label: "Startup Advisor", href: "/startup-advisor" },
        { label: "Search Sandbox", href: "/search" },
        { label: "Profile", href: "/profile" },
      ]
    : [
        { label: "Features", href: "/#features" },
        { label: "How it Works", href: "/#how-it-works" },
        { label: "Testimonials", href: "/#testimonials" },
        { label: "FAQ", href: "/#faq" },
      ];

  const handleSignOut = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await logout();
      router.push("/");
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  const handleLogoClick = () => {
    router.push(isAppView ? "/dashboard" : "/");
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-zinc-200/50 dark:border-zinc-800/50 bg-white/75 dark:bg-zinc-950/75 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            onClick={handleLogoClick}
            className="flex-shrink-0 flex items-center gap-2 cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/20">
              <Brain size={22} />
            </div>
            <span className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-zinc-50 dark:to-zinc-400">
              Innovate<span className="text-violet-500">AI</span>
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right actions (Desktop) */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              {mounted ? (
                theme === "light" ? (
                  <Sun size={20} />
                ) : theme === "dark" ? (
                  <Moon size={20} />
                ) : (
                  <Monitor size={20} />
                )
              ) : (
                <div className="w-5 h-5" />
              )}
            </button>

            {isAppView ? (
              <button
                onClick={handleSignOut}
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors cursor-pointer bg-transparent border-none"
              >
                Sign Out
              </button>
            ) : (
              <a
                href="/login"
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors cursor-pointer"
              >
                Sign In
              </a>
            )}
            
            <a
              href={isAppView ? "/search" : "/signup"}
              className="relative group overflow-hidden px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-sm font-semibold text-white shadow-md shadow-violet-500/10 hover:shadow-lg hover:shadow-violet-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-center"
            >
              <span className="relative z-10">{isAppView ? "Search Sandbox" : "Get Started"}</span>
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-gradient-to-r from-indigo-600 to-violet-600 transition-transform duration-500 ease-out -z-0" />
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-3">
            {/* Theme Toggle (Mobile) */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              {mounted ? (
                theme === "light" ? (
                  <Sun size={18} />
                ) : theme === "dark" ? (
                  <Moon size={18} />
                ) : (
                  <Monitor size={18} />
                )
              ) : (
                <div className="w-[18px] h-[18px]" />
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors focus:outline-none cursor-pointer"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-lg animate-in slide-in-from-top-4 duration-200">
          <div className="px-4 pt-2 pb-6 space-y-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-base font-medium text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors py-2"
              >
                {link.label}
              </a>
            ))}
            <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 flex flex-col gap-3">
              {isAppView ? (
                <button 
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    handleSignOut(e);
                  }}
                  className="w-full text-center py-2 text-base font-medium text-zinc-700 dark:text-zinc-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors cursor-pointer bg-transparent border-none"
                >
                  Sign Out
                </button>
              ) : (
                <a 
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-base font-medium text-zinc-700 dark:text-zinc-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors cursor-pointer"
                >
                  Sign In
                </a>
              )}
              <a 
                href={isAppView ? "/search" : "/signup"}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-center text-base font-semibold text-white shadow-md shadow-violet-500/10 cursor-pointer"
              >
                {isAppView ? "Search Sandbox" : "Get Started"}
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
