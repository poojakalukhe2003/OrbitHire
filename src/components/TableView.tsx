"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpDown, ExternalLink, MapPin } from "lucide-react";
import { ApplicationStage, JobApplication } from "@/types/application";
import { STAGES, getMatchScore, getStageMeta, needsFollowUp } from "@/lib/analytics";

interface TableViewProps {
  applications: JobApplication[];
  onSelect: (app: JobApplication) => void;
  onMoveStage: (id: string, nextStage: ApplicationStage) => void;
}

type SortKey = "company" | "stage" | "match" | "appliedDate";

export function TableView({ applications, onSelect, onMoveStage }: TableViewProps) {
  const [sortKey, setSortKey] = useState<SortKey>("appliedDate");
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = useMemo(() => {
    const copy = [...applications];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "company") cmp = a.company.localeCompare(b.company);
      else if (sortKey === "stage") cmp = a.stage.localeCompare(b.stage);
      else if (sortKey === "match") cmp = getMatchScore(a) - getMatchScore(b);
      else cmp = a.appliedDate.localeCompare(b.appliedDate);
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [applications, sortAsc, sortKey]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(key === "company");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 shadow-sm overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => toggleSort("company")}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Company &amp; Role <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => toggleSort("stage")}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Stage <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-3 px-4">Work / CTC</th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => toggleSort("match")}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Role Fit <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => toggleSort("appliedDate")}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Applied <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {sorted.map((app, i) => {
              const meta = getStageMeta(app.stage);
              const match = getMatchScore(app);
              const due = needsFollowUp(app);

              return (
                <motion.tr
                  key={app.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.025 }}
                  onClick={() => onSelect(app)}
                  className="hover:bg-indigo-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                        {app.company.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          {app.company}
                          {due && (
                            <span className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 px-2 py-0.5 text-[10px] font-semibold">
                              Follow-up due
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {app.role}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      aria-label={`Change stage for ${app.company}`}
                      value={app.stage}
                      onChange={(e) =>
                        onMoveStage(app.id, e.target.value as ApplicationStage)
                      }
                      className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none cursor-pointer ${meta.pillClass}`}
                    >
                      {STAGES.map((s) => (
                        <option
                          key={s.id}
                          value={s.id}
                          className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        >
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3 px-4">
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {app.salaryRange || "Not listed"}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {app.workMode} · {app.location}
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 w-28">
                      <div className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          style={{ width: `${match}%` }}
                          className={`h-full rounded-full ${
                            match >= 80
                              ? "bg-emerald-500"
                              : match >= 60
                              ? "bg-indigo-500"
                              : "bg-amber-500"
                          }`}
                        />
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {match}%
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {app.appliedDate}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(app);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </button>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
        {sorted.map((app) => {
          const meta = getStageMeta(app.stage);
          const match = getMatchScore(app);
          return (
            <div
              key={app.id}
              onClick={() => onSelect(app)}
              className="p-4 active:bg-slate-50 dark:active:bg-slate-800/50 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                    {app.company}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{app.role}</p>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.pillClass}`}
                >
                  {meta.shortLabel}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {app.workMode} · {app.salaryRange}
                </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {match}% Fit
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {sorted.length === 0 && (
        <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No applications match the current filters.
        </div>
      )}
    </div>
  );
}
