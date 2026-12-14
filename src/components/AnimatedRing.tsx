"use client";

import { motion } from "framer-motion";

interface AnimatedRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  colorClass?: string;
}

export function AnimatedRing({
  value,
  size = 68,
  strokeWidth = 6,
  label,
  colorClass,
}: AnimatedRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const autoColor =
    colorClass ??
    (clamped >= 75
      ? "text-emerald-500"
      : clamped >= 50
      ? "text-indigo-500"
      : "text-amber-500");

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className={autoColor}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
          {clamped}%
        </span>
        {label && (
          <span className="text-[9px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
