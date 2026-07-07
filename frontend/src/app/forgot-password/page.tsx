"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, isConfigValid } from "@/firebase/firebase";
import { Sparkles, Brain } from "@/components/Icons";
import { useRouter } from "next/navigation";

export default function ForgotPassword() {
  const { user } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg("Please enter your email address.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      if (!isConfigValid) {
        // Simulated Mock Password Reset Flow
        setTimeout(() => {
          setSuccessMsg(`Mock Password Reset Link dispatched to: ${email}. Please check your imaginary inbox.`);
          setLoading(false);
        }, 1500);
        return;
      }

      // Real Firebase Password Reset Email
      await sendPasswordResetEmail(auth, email);
      setSuccessMsg("A password recovery link has been dispatched to your email address.");
      setLoading(false);
    } catch (err: unknown) {
      const error = err as { message?: string };
      console.error(error);
      setErrorMsg(error.message || "Failed to transmit password reset email.");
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
            <h2 className="text-2xl font-extrabold tracking-tight">Recover Password</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              We will send you a secure link to reset your account password
            </p>
          </div>

          {/* Success messages */}
          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-605 dark:text-emerald-400 text-xs font-semibold leading-relaxed">
              ✔ {successMsg}
            </div>
          )}

          {/* Error messages */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold leading-relaxed animate-shake">
              ⚠️ {errorMsg}
            </div>
          )}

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
                disabled={loading}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow shadow-violet-500/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Sending Link...</span>
                </>
              ) : (
                <>
                  <span>Send Recovery Email</span>
                  <Sparkles size={14} />
                </>
              )}
            </button>
          </form>

          {/* Footer redirect */}
          <p className="text-center text-xs font-semibold text-zinc-500">
            Remembered your credentials?{" "}
            <a href="/login" className="text-violet-600 hover:underline">
              Sign In
            </a>
          </p>

        </div>
      </main>

      <Footer />
    </div>
  );
}
