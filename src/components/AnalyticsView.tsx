"use client";

import { motion } from "framer-motion";
import { Award, BarChart3, Target, TrendingUp } from "lucide-react";
import { JobApplication } from "@/types/application";
import {
  STAGES,
  calculateMomentumScore,
  getMatchScore,
  getSkillGapSummary,
} from "@/lib/analytics";
import { AnimatedRing } from "./AnimatedRing";

interface AnalyticsViewProps {
  applications: JobApplication[];
}

export function AnalyticsView({ applications }: AnalyticsViewProps) {
  const total = applications.length || 1;
  const momentum = calculateMomentumScore(applications);
  const avgFit = Math.round(
    applications.reduce((sum, a) => sum + getMatchScore(a), 0) / total
  );
  const interviewRate = Math.round(
    (applications.filter((a) =>
      ["screening", "interview", "offer"].includes(a.stage)
    ).length /
      total) *
      100
  );

  const skillSummary = getSkillGapSummary(applications).slice(0, 8);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  // Precompute donut segments purely without mutating during render
  const stageCounts = STAGES.map((s) => ({
    ...s,
    count: applications.filter((a) => a.stage === s.id).length,
  })).filter((s) => s.count > 0);

  const donutSegments = stageCounts.reduce<
    Array<(typeof stageCounts)[number] & { dash: number; offset: number }>
  >((acc, seg) => {
    const prev = acc[acc.length - 1];
    const startOffset = prev ? prev.offset - prev.dash : 0;
    const dash = (seg.count / total) * circumference;
    acc.push({ ...seg, dash, offset: startOffset });
    return acc;
  }, []);

  // Source breakdown
  const sourceMap = new Map<string, number>();
  for (const a of applications) {
    sourceMap.set(a.source, (sourceMap.get(a.source) ?? 0) + 1);
  }
  const sources = Array.from(sourceMap.entries()).sort((a, b) => b[1] - a[1]);
  const maxSource = sources[0]?.[1] ?? 1;

  return (
    <div className="space-y-4">
      {/* Top 3 Insight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-5 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Career Momentum
            </span>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {momentum} / 100
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Based on active pipeline, prep &amp; follow-ups
            </p>
          </div>
          <AnimatedRing value={momentum} size={74} strokeWidth={7} label="Score" />
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-5 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Avg Resume Fit
            </span>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {avgFit}%
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Skill overlap across {applications.length} roles
            </p>
          </div>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
            <Target className="h-6 w-6" />
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-5 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Interview Conversion
            </span>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {interviewRate}%
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Applications reaching screen or higher
            </p>
          </div>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Donut Chart */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-indigo-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Pipeline Distribution
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                {donutSegments.map((seg) => (
                    <motion.circle
                      key={seg.id}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={seg.accent}
                      strokeWidth="16"
                      strokeDasharray={`${seg.dash} ${circumference}`}
                      strokeDashoffset={seg.offset}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6 }}
                    />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {applications.length}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Total Roles
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {stageCounts.map((s) => (
                <div key={s.id} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <span className={`h-2.5 w-2.5 rounded-full ${s.dotClass}`} />
                    {s.label}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {s.count} ({Math.round((s.count / total) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Source Channel Performance */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Award className="h-4 w-4 text-emerald-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Application Channels
            </h3>
          </div>
          <div className="space-y-3">
            {sources.map(([source, count], idx) => (
              <div key={source}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {source}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {count} {count === 1 ? "role" : "roles"}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(count / maxSource) * 100}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.08 }}
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Skill Gap & Demand Matrix */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Skill Demand &amp; Readiness Matrix
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Aggregated from your target job descriptions — highlights skills to showcase vs gaps to practice
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {skillSummary.map((skill) => {
            const ratio = Math.round((skill.matched / skill.total) * 100);
            return (
              <div
                key={skill.name}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {skill.name}
                  </span>
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      ratio === 100
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {skill.matched}/{skill.total}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${ratio}%` }}
                    className={`h-full rounded-full ${
                      ratio === 100 ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                </div>
                <span className="mt-1.5 block text-[10px] text-slate-500 dark:text-slate-400">
                  {ratio === 100 ? "Ready for interviews" : "Focus area to practice"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
