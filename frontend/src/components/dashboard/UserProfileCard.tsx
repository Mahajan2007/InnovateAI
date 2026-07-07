"use client";

import React from "react";
import { Sparkles } from "../Icons";

interface UserProfileMock {
  displayName: string;
  email: string;
  role: string;
  credits: number;
  photoURL?: string;
}

interface UserProfileCardProps {
  user: UserProfileMock;
  onRefreshCredits?: () => void;
}

export default function UserProfileCard({
  user,
  onRefreshCredits,
}: UserProfileCardProps) {
  const getRoleLabel = (role: string) => {
    switch (role) {
      case "student":
        return "Student Innovator";
      case "startup":
        return "Startup Founder";
      case "developer":
        return "Fullstack Builder";
      default:
        return "AI Innovator";
    }
  };

  const avatarUrl = user.photoURL || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${user.displayName}`;

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-5 shadow-sm space-y-5">
      
      {/* Profile Header */}
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarUrl}
            alt={user.displayName}
            className="w-14 h-14 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 shadow-sm"
          />
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900" />
        </div>

        {/* Bio info */}
        <div>
          <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
            {user.displayName}
          </h4>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium truncate max-w-[150px]">
            {user.email}
          </p>
          <span className="inline-block text-[10px] font-extrabold uppercase mt-1 px-2.5 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/10">
            {getRoleLabel(user.role)}
          </span>
        </div>
      </div>

      {/* Credit stats card */}
      <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800/80 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
            <Sparkles size={10} className="text-violet-500" />
            Mentor Energy
          </p>
          <p className="text-lg font-extrabold text-zinc-800 dark:text-zinc-200">
            {user.credits} <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500">Credits</span>
          </p>
        </div>
        <button
          onClick={onRefreshCredits}
          className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300 text-[10px] font-bold transition-all cursor-pointer shadow-sm active:scale-[0.98]"
        >
          Top Up
        </button>
      </div>

      {/* Account actions */}
      <div className="space-y-2 pt-2">
        <button className="w-full py-2 rounded-xl text-center border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-semibold transition-colors cursor-pointer">
          Account Settings
        </button>
        <button className="w-full py-2 rounded-xl text-center bg-zinc-950 hover:bg-zinc-900 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-colors cursor-pointer shadow-sm">
          Upgrade Plan
        </button>
      </div>

    </div>
  );
}
