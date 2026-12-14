"use client";

import { motion } from "framer-motion";
import { CalendarClock, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { JobApplication } from "@/types/application";
import { daysUntil, getStageMeta, needsFollowUp } from "@/lib/analytics";

interface TimelineViewProps {
  applications: JobApplication[];
  onSelect: (app: JobApplication) => void;
}

interface TimelineEvent {
  id: string;
  date: string;
  company: string;
  title: string;
  subtitle: string;
  kind: "upcoming" | "followup" | "applied";
  app: JobApplication;
}

export function TimelineView({ applications, onSelect }: TimelineViewProps) {
  const events: TimelineEvent[] = [];

  for (const app of applications) {
    for (const round of app.rounds) {
      events.push({
        id: `round-${app.id}-${round.id}`,
        date: round.date,
        company: app.company,
        title: `${app.company} — ${round.title}`,
        subtitle: round.notes || app.role,
        kind: round.completed ? "applied" : "upcoming",
        app,
      });
    }

    if (needsFollowUp(app)) {
      events.push({
        id: `fu-${app.id}`,
        date: app.lastUpdated,
        company: app.company,
        title: `Follow up recommended with ${app.company}`,
        subtitle: `${app.role} · Applied ${app.appliedDate}`,
        kind: "followup",
        app,
      });
    } else if (app.rounds.length === 0) {
      events.push({
        id: `app-${app.id}`,
        date: app.appliedDate,
        company: app.company,
        title: `Logged ${app.company} (${getStageMeta(app.stage).shortLabel})`,
        subtitle: `${app.role} · via ${app.source}`,
        kind: "applied",
        app,
      });
    }
  }

  events.sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Interview &amp; Follow-Up Milestone Timeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Chronological feed of upcoming rounds, follow-up nudges, and logged milestones
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {events.length} events
        </span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
        {events.map((ev, idx) => {
          const until = daysUntil(ev.date);
          const Icon =
            ev.kind === "upcoming"
              ? CalendarClock
              : ev.kind === "followup"
              ? Clock
              : CheckCircle2;

          return (
            <motion.button
              key={ev.id}
              type="button"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              onClick={() => onSelect(ev.app)}
              className="relative w-full text-left rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 hover:border-indigo-400 dark:hover:border-indigo-500 transition-all cursor-pointer group"
            >
              <span
                className={`absolute -left-[22px] top-4 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white dark:ring-slate-900 ${
                  ev.kind === "upcoming"
                    ? "bg-indigo-600 text-white"
                    : ev.kind === "followup"
                    ? "bg-amber-500 text-white"
                    : "bg-emerald-500 text-white"
                }`}
              >
                <Icon className="h-3 w-3" />
              </span>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {ev.title}
                </span>
                <div className="flex items-center gap-2">
                  {ev.kind === "upcoming" && until !== null && until >= 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 text-[11px] font-semibold">
                      <Sparkles className="h-3 w-3" />
                      {until === 0 ? "Today" : `In ${until}d`}
                    </span>
                  )}
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {ev.date}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {ev.subtitle}
              </p>
            </motion.button>
          );
        })}

        {events.length === 0 && (
          <p className="text-sm text-slate-500 py-4">
            No timeline events yet. Add an application or interview round to track milestones.
          </p>
        )}
      </div>
    </div>
  );
}
