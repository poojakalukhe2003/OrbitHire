"use client";

import { motion } from "framer-motion";
import { BellRing, CalendarClock, CheckCircle2, ChevronRight, MailWarning } from "lucide-react";
import { ActionNudge } from "@/lib/analytics";

interface FollowUpRadarProps {
  nudges: ActionNudge[];
  onOpenApplication: (id: string) => void;
}

export function FollowUpRadar({ nudges, onOpenApplication }: FollowUpRadarProps) {
  if (nudges.length === 0) {
    return (
      <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/20 px-4 py-3 flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <p className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 font-medium">
          Follow-Up Radar clear — every active application and interview prep checklist is on track.
        </p>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-amber-200/80 dark:border-amber-900/40 bg-gradient-to-r from-amber-50/80 via-white to-indigo-50/70 dark:from-amber-950/25 dark:via-slate-900/90 dark:to-indigo-950/25 p-3.5 sm:p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
            Smart Follow-Up &amp; Interview Radar ({nudges.length})
          </h2>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
          Click any action to open its prep &amp; email composer
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {nudges.slice(0, 3).map((nudge, idx) => {
          const Icon =
            nudge.type === "interview"
              ? CalendarClock
              : nudge.type === "followup"
              ? MailWarning
              : BellRing;

          return (
            <motion.button
              key={nudge.id}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onOpenApplication(nudge.applicationId)}
              className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-3 py-2.5 text-left shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    nudge.urgency === "high"
                      ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {nudge.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {nudge.subtitle}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" />
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
