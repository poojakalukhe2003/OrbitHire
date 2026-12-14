"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  GripVertical,
  MapPin,
} from "lucide-react";
import { ApplicationStage, JobApplication } from "@/types/application";
import { STAGES, daysBetween, getMatchScore, needsFollowUp } from "@/lib/analytics";

interface BoardViewProps {
  applications: JobApplication[];
  onSelect: (app: JobApplication) => void;
  onMoveStage: (id: string, nextStage: ApplicationStage) => void;
}

export function BoardView({ applications, onSelect, onMoveStage }: BoardViewProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<ApplicationStage | null>(null);

  const visibleStages = STAGES;

  return (
    <div className="flex gap-3.5 overflow-x-auto pb-4 snap-x">
      {visibleStages.map((stage) => {
        const items = applications.filter((a) => a.stage === stage.id);
        const isDropTarget = dragOverStage === stage.id;
        const stageIdx = visibleStages.findIndex((s) => s.id === stage.id);
        const nextStage =
          stageIdx < visibleStages.length - 2 ? visibleStages[stageIdx + 1].id : null;

        return (
          <div
            key={stage.id}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverStage !== stage.id) setDragOverStage(stage.id);
            }}
            onDragLeave={() => {
              if (dragOverStage === stage.id) setDragOverStage(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const droppedId = e.dataTransfer.getData("text/plain") || draggingId;
              if (droppedId) {
                onMoveStage(droppedId, stage.id);
              }
              setDraggingId(null);
              setDragOverStage(null);
            }}
            className={`snap-start shrink-0 w-[290px] sm:w-[305px] rounded-2xl border border-t-4 ${
              stage.borderClass
            } transition-all p-3 flex flex-col max-h-[640px] ${
              isDropTarget
                ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 ring-2 ring-indigo-500/30"
                : "border-slate-200/80 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/55"
            }`}
          >
            <div className="flex items-center justify-between px-1 pb-2.5">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${stage.dotClass}`} />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {stage.label}
                </h3>
              </div>
              <span className="rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {items.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
              <AnimatePresence mode="popLayout">
                {items.map((app) => {
                  const match = getMatchScore(app);
                  const followUpDue = needsFollowUp(app);
                  const age = daysBetween(app.appliedDate);

                  return (
                    <motion.div
                      key={app.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      draggable
                      onDragStart={(e) => {
                        const dragEvent = e as unknown as React.DragEvent<HTMLDivElement>;
                        dragEvent.dataTransfer?.setData("text/plain", app.id);
                        setDraggingId(app.id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverStage(null);
                      }}
                      onClick={() => onSelect(app)}
                      className={`group rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-xs hover:shadow-md hover:border-indigo-400/70 dark:hover:border-indigo-500/70 transition-all cursor-pointer ${
                        draggingId === app.id ? "opacity-50 scale-[0.98]" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-indigo-600 dark:text-indigo-400 font-bold text-xs border border-indigo-500/20">
                            {app.company.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {app.company}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {app.role}
                            </p>
                          </div>
                        </div>

                        <GripVertical className="h-4 w-4 text-slate-300 dark:text-slate-600 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block" />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          className={`rounded-md px-1.5 py-0.5 font-semibold ${
                            match >= 80
                              ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                              : match >= 60
                              ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                              : "bg-amber-500/12 text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {match}% Fit
                        </span>
                        <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-slate-600 dark:text-slate-300">
                          {app.workMode}
                        </span>
                        {followUpDue && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 font-medium">
                            <Clock className="h-3 w-3" />
                            Follow up
                          </span>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{app.salaryRange || app.location}</span>
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {age}d
                          </span>
                          {nextStage && (
                            <button
                              type="button"
                              title={`Advance to ${nextStage}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onMoveStage(app.id, nextStage);
                              }}
                              className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                            >
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {items.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300/80 dark:border-slate-700/80 p-6 text-center text-xs text-slate-400 dark:text-slate-500 flex flex-col items-center gap-1.5">
                  <Building2 className="h-4 w-4 opacity-60" />
                  <span>Drop a role here</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
