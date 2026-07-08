"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Sparkles, Brain } from "@/components/Icons";
import Toast from "@/components/Toast";

export default function Login() {
  const { signInWithEmail, signInWithGoogle, user } = useAuth();
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [redirectPath, setRedirectPath] = useState("/dashboard");
  
  // Lockout protection states
  const [lockoutSecs, setLockoutSecs] = useState(0);
  const [lockoutActive, setLockoutActive] = useState(false);
  const [lastSubmitTime, setLastSubmitTime] = useState(0);

  // Retrieve redirect parameter safely
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectParam = params.get("redirect");
    if (redirectParam) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRedirectPath(redirectParam);
    }
  }, []);

  // Monitor and tick down lockout
  useEffect(() => {
    const checkEmailLockout = (targetEmail: string) => {
      if (!targetEmail) return;
      const key = `failed_login_lockout_${targetEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;
      const stored = localStorage.getItem(key);
      if (stored) {
        const { lockUntil } = JSON.parse(stored);
        if (Date.now() < lockUntil) {
          const remaining = Math.ceil((lockUntil - Date.now()) / 1000);
          setLockoutSecs(remaining);
          setLockoutActive(true);
          return;
        }
      }
      setLockoutActive(false);
      setLockoutSecs(0);
    };

    if (email) {
      checkEmailLockout(email);
    }

    const interval = setInterval(() => {
      if (email) {
        checkEmailLockout(email);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [email]);

  // If already logged in, redirect to the target path
  useEffect(() => {
    if (user) {
      router.push(redirectPath);
    }
  }, [user, redirectPath, router]);

  const translateAuthError = (code: string) => {
    switch (code) {
      case "auth/user-not-found":
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return "Incorrect email or password. Please verify your credentials.";
      case "auth/invalid-email":
        return "The email address is formatted incorrectly.";
      case "auth/too-many-requests":
        return "Too many requests. Account access is temporarily blocked.";
      case "auth/user-disabled":
        return "This user account has been disabled by administrators.";
      default:
        return "Authentication failed. Please verify connection and try again.";
    }
  };

  const registerFailedAttempt = (targetEmail: string) => {
    if (!targetEmail) return;
    const lockKey = `failed_login_lockout_${targetEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;
    const attemptsKey = `failed_login_attempts_${targetEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;
    
    const attempts = Number(localStorage.getItem(attemptsKey) || "0") + 1;
    if (attempts >= 5) {
      const lockUntil = Date.now() + 60000; // 60 seconds
      localStorage.setItem(lockKey, JSON.stringify({ lockUntil }));
      localStorage.setItem(attemptsKey, "0");
      setLockoutActive(true);
      setLockoutSecs(60);
      setToast({ message: "Too many failed attempts. Access blocked for 60 seconds.", type: "error" });
    } else {
      localStorage.setItem(attemptsKey, String(attempts));
      setToast({ message: `Invalid credentials. Attempt ${attempts} of 5 before lockout.`, type: "error" });
    }
  };

  const clearFailedAttempts = (targetEmail: string) => {
    if (!targetEmail) return;
    const lockKey = `failed_login_lockout_${targetEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;
    const attemptsKey = `failed_login_attempts_${targetEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;
    localStorage.removeItem(lockKey);
    localStorage.removeItem(attemptsKey);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setToast({ message: "Please fill in all credentials.", type: "error" });
      return;
    }

    // Rate-limiting check
    if (Date.now() - lastSubmitTime < 2000) {
      setToast({ message: "Multiple rapid requests. Please wait.", type: "error" });
      return;
    }

    if (lockoutActive) {
      setToast({ message: `Lockout active. Please wait ${lockoutSecs} seconds.`, type: "error" });
      return;
    }

    setLastSubmitTime(Date.now());
    setLoading(true);
    setToast(null);
    
    try {
      await signInWithEmail(email, password);
      clearFailedAttempts(email);
      setToast({ message: "Authenticated successfully!", type: "success" });
      router.push(redirectPath);
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      console.error(error);
      registerFailedAttempt(email);
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setToast(null);
    try {
      await signInWithGoogle();
      setToast({ message: "Google Social Sign-In success!", type: "success" });
      router.push(redirectPath);
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      console.error(error);
      setToast({ message: translateAuthError(error.code || "") || error.message || "Google Social login failed.", type: "error" });
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow flex items-center justify-center py-16 px-4 relative overflow-hidden">
        {/* Glow backdrop bubbles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        {/* Glass card container */}
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md p-6 sm:p-8 shadow-xl space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="mx-auto p-2 w-fit rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow shadow-violet-500/10">
              <Brain size={24} />
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">Sign In to InnovateAI</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Access your project blueprints, bookmarks, and search logs
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Email Address
              </label>
              <input
                type="email"
                placeholder="developer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading || lockoutActive}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Password
                </label>
                <a href="/forgot-password" className="text-[10px] font-bold text-violet-600 hover:underline">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading || lockoutActive}
                  className="w-full px-4 py-2.5 pr-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading || lockoutActive}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 cursor-pointer disabled:opacity-50"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Lockout Warning Alert */}
            {lockoutActive && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold leading-relaxed">
                ⚠️ Account temporarily locked out. Please retry in {lockoutSecs}s.
              </div>
            )}

            {/* Quick credentials hint */}
            <div className="text-[10px] text-zinc-400 font-medium bg-zinc-50 dark:bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50">
              💡 <span className="font-bold">Sandbox Hint:</span> Use credentials <code className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">alex.rivera@mit.edu</code> / <code className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">password123</code> to test local mock login immediately!
            </div>

            <button
              type="submit"
              disabled={loading || lockoutActive}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow shadow-violet-500/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Session...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <Sparkles size={14} />
                </>
              )}
            </button>
          </form>

          {/* Social login divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
            <span className="flex-shrink mx-4 text-[10px] font-bold text-zinc-400 font-mono">OR CONTINUE WITH</span>
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
          </div>

          {/* Google OAuth button */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading || lockoutActive}
            className="w-full py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-305 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Google Accounts</span>
          </button>

          {/* Footer redirect */}
          <p className="text-center text-xs font-semibold text-zinc-500">
            Don&apos;t have an account?{" "}
            <a href="/signup" className="text-violet-600 hover:underline">
              Sign Up
            </a>
          </p>

        </div>
      </main>

      <Footer />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
