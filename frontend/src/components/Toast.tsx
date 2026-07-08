import React, { useEffect } from "react";
import { Check, X } from "./Icons";

interface ToastProps {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type, onClose, duration = 4000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const typeStyles = {
    success: "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    error: "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400",
    info: "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
  };

  const Icon = type === "success" ? Check : X;

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-md shadow-lg animate-in slide-in-from-bottom-5 duration-300 ${typeStyles[type]}`}>
      <span className="p-1 rounded-lg bg-white/20">
        <Icon size={16} />
      </span>
      <span className="text-xs font-semibold">{message}</span>
      <button onClick={onClose} className="text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 ml-2 cursor-pointer font-bold">
        ✕
      </button>
    </div>
  );
}
