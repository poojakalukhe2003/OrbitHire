"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  Kanban,
  Moon,
  Plus,
  Search,
  Table2,
} from "lucide-react";
import { JobApplication, ViewMode } from "@/types/application";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  applications: JobApplication[];
  onSelectApp: (app: JobApplication) => void;
  onSwitchView: (view: ViewMode) => void;
  onOpenNew: () => void;
  onToggleTheme: () => void;
}

export function CommandPalette({
  open,
  onClose,
  applications,
  onSelectApp,
  onSwitchView,
  onOpenNew,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  if (!open) return null;

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  const q = query.toLowerCase().trim();
  const matchedApps = applications
    .filter(
      (a) =>
        a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)
    )
    .slice(0, 5);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -8 }}
          className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl overflow-hidden"
        >
          <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to company, switch view, or run action..."
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white outline-none"
            />
            <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
              ESC
            </kbd>
          </div>

          <div className="max-h-80 overflow-y-auto p-2 space-y-2">
            <div>
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Quick Actions
              </div>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onOpenNew();
                    handleClose();
                  }}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-indigo-500" /> Add Application
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleTheme();
                    handleClose();
                  }}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Moon className="h-3.5 w-3.5 text-amber-500" /> Toggle Theme
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchView("board");
                    handleClose();
                  }}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Kanban className="h-3.5 w-3.5 text-blue-500" /> Pipeline Board
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchView("table");
                    handleClose();
                  }}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Table2 className="h-3.5 w-3.5 text-violet-500" /> Table View
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchView("timeline");
                    handleClose();
                  }}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <CalendarClock className="h-3.5 w-3.5 text-emerald-500" /> Timeline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchView("analytics");
                    handleClose();
                  }}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-rose-500" /> Insights
                </button>
              </div>
            </div>

            <div>
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Applications
              </div>
              {matchedApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    onSelectApp(app);
                    handleClose();
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                    <Briefcase className="h-3.5 w-3.5 text-indigo-500" />
                    {app.company}
                    <span className="text-slate-500 font-normal">— {app.role}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
