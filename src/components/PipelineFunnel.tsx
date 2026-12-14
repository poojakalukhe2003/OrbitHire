"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { ApplicationStage, JobApplication } from "@/types/application";
import { STAGES } from "@/lib/analytics";

interface PipelineFunnelProps {
  applications: JobApplication[];
  activeStage: ApplicationStage | "all";
  onSelectStage: (stage: ApplicationStage | "all") => void;
}

export function PipelineFunnel({
  applications,
  activeStage,
  onSelectStage,
}: PipelineFunnelProps) {
  const counts = STAGES.reduce<Record<ApplicationStage, number>>(
    (acc, s) => {
      acc[s.id] = applications.filter((a) => a.stage === s.id).length;
      return acc;
    },
    {
      wishlist: 0,
      applied: 0,
      screening: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    }
  );

  const flowStages = STAGES.filter((s) => s.id !== "rejected");
  const totalCount = applications.length || 1;

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 backdrop-blur-md p-4 sm:p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Interactive Pipeline Flow
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any stage to filter your workspace and inspect conversion velocity
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectStage("all")}
          className={`relative px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
            activeStage === "all"
              ? "text-white"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          {activeStage === "all" && (
            <motion.span
              layoutId="pipeline-active-pill"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="absolute inset-0 rounded-full bg-slate-900 dark:bg-indigo-600"
            />
          )}
          <span className="relative z-10">All Roles ({applications.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {flowStages.map((stage, idx) => {
          const count = counts[stage.id];
          const isSelected = activeStage === stage.id;
          const pct = Math.round((count / totalCount) * 100);

          return (
            <div key={stage.id} className="relative flex items-center">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectStage(isSelected ? "all" : stage.id)}
                className={`relative w-full text-left rounded-xl border p-3 transition-all cursor-pointer overflow-hidden ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm ring-1 ring-indigo-500/30"
                    : "border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span className={`h-2 w-2 rounded-full ${stage.dotClass}`} />
                    {stage.shortLabel}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    {pct}%
                  </span>
                </div>

                <div className="mt-2 flex items-baseline justify-between">
                  <motion.span
                    key={count}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                  >
                    {count}
                  </motion.span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {count === 1 ? "role" : "roles"}
                  </span>
                </div>

                <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(count > 0 ? 12 : 0, pct)}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{ backgroundColor: stage.accent }}
                    className="h-full rounded-full"
                  />
                </div>
              </motion.button>

              {idx < flowStages.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-700 hidden xl:block -mr-2 ml-0.5 z-10" />
              )}
            </div>
          );
        })}

        {/* Archived / Closed quick chip */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectStage(activeStage === "rejected" ? "all" : "rejected")}
          className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
            activeStage === "rejected"
              ? "border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 ring-1 ring-rose-500/30"
              : "border-dashed border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Closed
          </span>
          <div className="mt-2 text-2xl font-bold text-slate-800 dark:text-slate-200">
            {counts.rejected}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">Lessons logged</div>
        </motion.button>
      </div>
    </section>
  );
}
