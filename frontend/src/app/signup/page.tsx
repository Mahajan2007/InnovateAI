"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Sparkles, Brain } from "@/components/Icons";
import Toast from "@/components/Toast";

// Password Complexity Validator
function validatePassword(password: string, name: string = "", email: string = "") {
  const meetsMinLength = password.length >= 12;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]\{\}\|;:',\.<>\/?]/.test(password);
  const noSpaces = !/\s/.test(password);
  
  let notContainsNameOrEmail = true;
  if (password) {
    if (name && name.length >= 3 && password.toLowerCase().includes(name.toLowerCase())) {
      notContainsNameOrEmail = false;
    }
    if (email) {
      const emailUsername = email.split("@")[0];
      if (emailUsername && emailUsername.length >= 3 && password.toLowerCase().includes(emailUsername.toLowerCase())) {
        notContainsNameOrEmail = false;
      }
    }
  }

  const commonPasswords = ["password123", "1234567890", "qwertyuiopas", "innovateai123", "administrator"];
  const notCommon = !commonPasswords.includes(password.toLowerCase());

  let score = 0;
  if (password.length >= 6) {
    if (password.length >= 8) score++;
    if (meetsMinLength) score++;
    if (hasUppercase && hasLowercase) score++;
    if (hasNumber) score++;
    if (hasSpecial) score++;
  }
  
  if (!noSpaces || !notContainsNameOrEmail || !notCommon) {
    score = Math.max(1, score - 2);
  }

  let strengthLabel = "Very Weak";
  if (score >= 5 && password.length >= 16) {
    strengthLabel = "Very Strong";
  } else if (score >= 4) {
    strengthLabel = "Strong";
  } else if (score >= 3) {
    strengthLabel = "Medium";
  } else if (score >= 2) {
    strengthLabel = "Weak";
  }

  return {
    meetsMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecial,
    noSpaces,
    notContainsNameOrEmail,
    notCommon,
    strengthScore: score,
    strengthLabel,
    isValid: meetsMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial && noSpaces && notContainsNameOrEmail && notCommon
  };
}

export default function SignUp() {
  const { signUpWithEmail, signInWithGoogle, user } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"student" | "developer" | "researcher" | "startup" | "admin">("student");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [redirectPath, setRedirectPath] = useState("/dashboard");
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

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push(redirectPath);
    }
  }, [user, redirectPath, router]);

  // Compute validations real-time
  const validation = validatePassword(password, name, email);
  const passwordsMatch = password === confirmPassword && password !== "";
  const canRegister = name.trim() !== "" && email.trim() !== "" && validation.isValid && passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canRegister) {
      setToast({ message: "Please resolve all password strength requirements first.", type: "error" });
      return;
    }

    if (Date.now() - lastSubmitTime < 2000) {
      setToast({ message: "Multiple rapid requests. Please wait.", type: "error" });
      return;
    }

    setLastSubmitTime(Date.now());
    setLoading(true);
    setToast(null);

    try {
      await signUpWithEmail(email, name, role, password);
      setToast({ message: "Account created successfully! Verification email sent.", type: "success" });
      router.push(redirectPath);
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      console.error(error);
      setToast({ message: error.message || "Failed to create user account.", type: "error" });
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    setToast(null);
    try {
      await signInWithGoogle();
      setToast({ message: "Google Social Sign-Up success!", type: "success" });
      router.push(redirectPath);
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      console.error(error);
      setToast({ message: error.message || "Google Social registration failed.", type: "error" });
      setLoading(false);
    }
  };

  const getStrengthBarWidth = (score: number) => {
    if (!password) return "0%";
    switch (score) {
      case 1: return "20%";
      case 2: return "40%";
      case 3: return "60%";
      case 4: return "80%";
      case 5: return "100%";
      default: return "10%";
    }
  };

  const getStrengthColor = (label: string) => {
    switch (label) {
      case "Very Weak": return "bg-rose-500";
      case "Weak": return "bg-orange-500";
      case "Medium": return "bg-amber-500";
      case "Strong": return "bg-emerald-500";
      case "Very Strong": return "bg-green-600";
      default: return "bg-zinc-200 dark:bg-zinc-800";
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
            <h2 className="text-2xl font-extrabold tracking-tight">Create an Account</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Join InnovateAI to start generating engineering blueprints
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Alex Rivera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all disabled:opacity-50"
              />
            </div>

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
                required
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Innovation Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "student" | "developer" | "researcher" | "startup" | "admin")}
                disabled={loading}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all cursor-pointer disabled:opacity-50"
              >
                <option value="student">Student Innovator</option>
                <option value="developer">Fullstack Builder</option>
                <option value="startup">Startup Founder</option>
                <option value="researcher">AI Researcher</option>
                <option value="admin">System Admin</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 12 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                  className="w-full px-4 py-2.5 pr-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 cursor-pointer disabled:opacity-50"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {/* Password Strength Meter */}
              {password && (
                <div className="space-y-1 pt-1.5 animate-in fade-in duration-200">
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-zinc-400 uppercase font-mono">Password strength</span>
                    <span className={`${getStrengthColor(validation.strengthLabel)} bg-clip-text text-transparent`}>
                      {validation.strengthLabel}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getStrengthColor(validation.strengthLabel)}`}
                      style={{ width: getStrengthBarWidth(validation.strengthScore) }}
                    />
                  </div>
                </div>
              )}

              {/* Real-time Checklist */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-2 bg-zinc-50/50 dark:bg-zinc-950/20 p-2.5 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 text-[10px] font-semibold text-zinc-500">
                <div className={`flex items-center gap-1.5 ${validation.meetsMinLength ? "text-emerald-500" : "text-zinc-400"}`}>
                  <span>{validation.meetsMinLength ? "✓" : "○"}</span>
                  <span>Min 12 characters</span>
                </div>
                <div className={`flex items-center gap-1.5 ${validation.hasUppercase ? "text-emerald-500" : "text-zinc-400"}`}>
                  <span>{validation.hasUppercase ? "✓" : "○"}</span>
                  <span>Uppercase letter</span>
                </div>
                <div className={`flex items-center gap-1.5 ${validation.hasLowercase ? "text-emerald-500" : "text-zinc-400"}`}>
                  <span>{validation.hasLowercase ? "✓" : "○"}</span>
                  <span>Lowercase letter</span>
                </div>
                <div className={`flex items-center gap-1.5 ${validation.hasNumber ? "text-emerald-500" : "text-zinc-400"}`}>
                  <span>{validation.hasNumber ? "✓" : "○"}</span>
                  <span>At least 1 number</span>
                </div>
                <div className={`flex items-center gap-1.5 ${validation.hasSpecial ? "text-emerald-500" : "text-zinc-400"}`}>
                  <span>{validation.hasSpecial ? "✓" : "○"}</span>
                  <span>Special character</span>
                </div>
                <div className={`flex items-center gap-1.5 ${validation.noSpaces ? "text-emerald-500" : "text-zinc-400"}`}>
                  <span>{validation.noSpaces ? "✓" : "○"}</span>
                  <span>No spaces</span>
                </div>
                <div className={`col-span-2 flex items-center gap-1.5 ${validation.notContainsNameOrEmail ? "text-emerald-500" : "text-rose-500"}`}>
                  <span>{validation.notContainsNameOrEmail ? "✓" : "✗"}</span>
                  <span>Cannot contain name or email identifier</span>
                </div>
                <div className={`col-span-2 flex items-center gap-1.5 ${validation.notCommon ? "text-emerald-500" : "text-rose-500"}`}>
                  <span>{validation.notCommon ? "✓" : "✗"}</span>
                  <span>Exclude commonly used passwords</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                  className="w-full px-4 py-2.5 pr-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-all disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={loading}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 cursor-pointer disabled:opacity-50"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>

              {confirmPassword && (
                <div className="text-[10px] font-bold pt-0.5 pl-1">
                  {passwordsMatch ? (
                    <span className="text-emerald-500 flex items-center gap-1">✓ Passwords match</span>
                  ) : (
                    <span className="text-rose-500 flex items-center gap-1">✗ Passwords do not match</span>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !canRegister}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow shadow-violet-500/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <Sparkles size={14} />
                </>
              )}
            </button>
          </form>

          {/* Social login divider */}
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
            <span className="flex-shrink mx-4 text-[10px] font-bold text-zinc-400 font-mono">OR SIGN UP WITH</span>
            <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
          </div>

          {/* Google OAuth button */}
          <button
            onClick={handleGoogleSignup}
            disabled={loading}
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
            Already have an account?{" "}
            <a href="/login" className="text-violet-600 hover:underline">
              Sign In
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
