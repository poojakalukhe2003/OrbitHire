"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  Command,
  Download,
  Kanban,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Table2,
} from "lucide-react";
import {
  ApplicationStage,
  JobApplication,
  ViewMode,
  WorkMode,
} from "@/types/application";
import { SEED_APPLICATIONS } from "@/data/seedApplications";
import {
  applicationsToCsv,
  buildActionNudges,
  calculateMomentumScore,
  getStageMeta,
} from "@/lib/analytics";
import { AnimatedRing } from "./AnimatedRing";
import { PipelineFunnel } from "./PipelineFunnel";
import { FollowUpRadar } from "./FollowUpRadar";
import { BoardView } from "./BoardView";
import { TableView } from "./TableView";
import { TimelineView } from "./TimelineView";
import { AnalyticsView } from "./AnalyticsView";
import { ApplicationDrawer } from "./ApplicationDrawer";
import { AddApplicationModal } from "./AddApplicationModal";
import { CommandPalette } from "./CommandPalette";

const STORAGE_KEY = "orbithire.applications.v1";
const THEME_KEY = "orbithire.theme.v1";

// External store for applications (avoids hydration mismatch & setState-in-effect)
let cachedApps: JobApplication[] | null = null;
const appListeners = new Set<() => void>();

function getAppsSnapshot(): JobApplication[] {
  if (cachedApps !== null) return cachedApps;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as JobApplication[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedApps = parsed;
        return cachedApps;
      }
    }
  } catch {
    // ignore storage errors
  }
  cachedApps = SEED_APPLICATIONS;
  return cachedApps;
}

function getAppsServerSnapshot(): JobApplication[] {
  return SEED_APPLICATIONS;
}

function subscribeApps(listener: () => void): () => void {
  appListeners.add(listener);
  return () => appListeners.delete(listener);
}

function writeApps(
  updater: JobApplication[] | ((prev: JobApplication[]) => JobApplication[])
) {
  const prev = getAppsSnapshot();
  const next = typeof updater === "function" ? updater(prev) : updater;
  cachedApps = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  appListeners.forEach((l) => l());
}

// External store for theme
let cachedDark: boolean | null = null;
const themeListeners = new Set<() => void>();

function getThemeSnapshot(): boolean {
  if (cachedDark !== null) return cachedDark;
  try {
    const saved = localStorage.getItem(THEME_KEY);
    cachedDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
  } catch {
    cachedDark = false;
  }
  return cachedDark;
}

function getThemeServerSnapshot(): boolean {
  return false;
}

function subscribeTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

function writeTheme(next: boolean) {
  cachedDark = next;
  try {
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
  } catch {
    // ignore
  }
  themeListeners.forEach((l) => l());
}

export function DashboardClient() {
  const applications = useSyncExternalStore(
    subscribeApps,
    getAppsSnapshot,
    getAppsServerSnapshot
  );
  const dark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const [view, setView] = useState<ViewMode>("board");
  const [activeStage, setActiveStage] = useState<ApplicationStage | "all">(
    "all"
  );
  const [workModeFilter, setWorkModeFilter] = useState<WorkMode | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  // Sync dark class onto root <html> element
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Global keyboard shortcuts (Ctrl/Cmd + K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleTheme = () => {
    writeTheme(!dark);
  };

  const filteredApplications = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return applications.filter((app) => {
      if (activeStage !== "all" && app.stage !== activeStage) return false;
      if (workModeFilter !== "all" && app.workMode !== workModeFilter)
        return false;
      if (!q) return true;
      return (
        app.company.toLowerCase().includes(q) ||
        app.role.toLowerCase().includes(q) ||
        app.location.toLowerCase().includes(q) ||
        app.skills.some((s) => s.name.toLowerCase().includes(q))
      );
    });
  }, [activeStage, applications, searchQuery, workModeFilter]);

  const nudges = useMemo(
    () => buildActionNudges(applications),
    [applications]
  );
  const momentumScore = useMemo(
    () => calculateMomentumScore(applications),
    [applications]
  );
  const selectedApp = useMemo(
    () => applications.find((a) => a.id === selectedId) ?? null,
    [applications, selectedId]
  );

  const handleMoveStage = (id: string, nextStage: ApplicationStage) => {
    const target = applications.find((a) => a.id === id);
    if (!target || target.stage === nextStage) return;
    writeApps((prev) =>
      prev.map((app) =>
        app.id === id
          ? {
              ...app,
              stage: nextStage,
              lastUpdated: new Date().toISOString().split("T")[0],
            }
          : app
      )
    );
    notify(`Moved ${target.company} to ${getStageMeta(nextStage).label}`);
  };

  const handleUpdateApp = (updated: JobApplication) => {
    writeApps((prev) =>
      prev.map((app) => (app.id === updated.id ? updated : app))
    );
  };

  const handleDeleteApp = (id: string) => {
    const target = applications.find((a) => a.id === id);
    writeApps((prev) => prev.filter((app) => app.id !== id));
    if (target) notify(`Removed ${target.company}`);
  };

  const handleAddApp = (newApp: JobApplication) => {
    writeApps((prev) => [newApp, ...prev]);
    notify(`Added ${newApp.company} — ${newApp.role}`);
  };

  const handleExportCsv = () => {
    const csv = applicationsToCsv(filteredApplications);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "job-applications.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filteredApplications.length} applications to CSV`);
  };

  const handleResetDemo = () => {
    writeApps(SEED_APPLICATIONS);
    setActiveStage("all");
    setWorkModeFilter("all");
    setSearchQuery("");
    notify("Restored curated sample dataset");
  };

  const activeCount = applications.filter((a) => a.stage !== "rejected").length;
  const interviewingCount = applications.filter(
    (a) => a.stage === "interview" || a.stage === "screening"
  ).length;
  const offerCount = applications.filter((a) => a.stage === "offer").length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <Briefcase className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  OrbitHire
                </h1>
                <span className="hidden sm:inline-flex rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Command Center
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                {activeCount} active · {interviewingCount} in interviews ·{" "}
                {offerCount} offer{offerCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden md:inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:border-indigo-400 transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick jump</span>
              <kbd className="inline-flex items-center gap-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-[10px] font-mono">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              title="Export filtered list to CSV"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset sample data"
              className="hidden sm:inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Role</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-5 space-y-4">
        {/* Hero Momentum + Follow-Up Radar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md p-4 flex items-center justify-between gap-4 shadow-sm">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Career Momentum
              </span>
              <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                Search Health Index
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Tracks active pipeline, skill fit &amp; timely follow-ups
              </p>
            </div>
            <AnimatedRing
              value={momentumScore}
              size={72}
              strokeWidth={7}
              label="Pulse"
            />
          </div>

          <div className="lg:col-span-8">
            <FollowUpRadar
              nudges={nudges}
              onOpenApplication={(id) => setSelectedId(id)}
            />
          </div>
        </div>

        {/* Interactive Pipeline Flow */}
        <PipelineFunnel
          applications={applications}
          activeStage={activeStage}
          onSelectStage={setActiveStage}
        />

        {/* Workspace Controls Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          {/* Morphing View Switcher */}
          <div className="inline-flex items-center self-start shrink-0 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 p-1 shadow-xs max-w-full overflow-x-auto">
            {(
              [
                { id: "board", label: "Board", icon: Kanban },
                { id: "table", label: "Table", icon: Table2 },
                { id: "timeline", label: "Timeline", icon: CalendarClock },
                { id: "analytics", label: "Analytics", icon: BarChart3 },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "text-white"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="workspace-view-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-slate-900 dark:bg-indigo-600"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Work Mode Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter company, role, skill..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-8 pr-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 text-xs">
              {(["all", "Remote", "Hybrid", "On-site"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setWorkModeFilter(mode)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                    workModeFilter === mode
                      ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-semibold"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {mode === "all" ? "All Modes" : mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active View Canvas */}
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {view === "board" && (
              <BoardView
                applications={filteredApplications}
                onSelect={(app) => setSelectedId(app.id)}
                onMoveStage={handleMoveStage}
              />
            )}
            {view === "table" && (
              <TableView
                applications={filteredApplications}
                onSelect={(app) => setSelectedId(app.id)}
                onMoveStage={handleMoveStage}
              />
            )}
            {view === "timeline" && (
              <TimelineView
                applications={filteredApplications}
                onSelect={(app) => setSelectedId(app.id)}
              />
            )}
            {view === "analytics" && (
              <AnalyticsView applications={applications} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Slide-Over Detail Cockpit */}
      <ApplicationDrawer
        application={selectedApp}
        onClose={() => setSelectedId(null)}
        onUpdate={handleUpdateApp}
        onDelete={handleDeleteApp}
      />

      {/* Add Role Modal */}
      <AddApplicationModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddApp}
      />

      {/* Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        applications={applications}
        onSelectApp={(app) => setSelectedId(app.id)}
        onSwitchView={setView}
        onOpenNew={() => setAddModalOpen(true)}
        onToggleTheme={toggleTheme}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white px-4 py-2.5 text-xs font-semibold shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
