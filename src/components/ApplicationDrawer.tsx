"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { ApplicationStage, JobApplication } from "@/types/application";
import {
  STAGES,
  generateFollowUpMessage,
  getMatchScore,
  getStageMeta,
} from "@/lib/analytics";
import { AnimatedRing } from "./AnimatedRing";

interface ApplicationDrawerProps {
  application: JobApplication | null;
  onClose: () => void;
  onUpdate: (updated: JobApplication) => void;
  onDelete: (id: string) => void;
}

type DrawerTab = "fit" | "rounds" | "followup";

export function ApplicationDrawer({
  application,
  onClose,
  onUpdate,
  onDelete,
}: ApplicationDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>("fit");
  const [newSkill, setNewSkill] = useState("");
  const [newPrep, setNewPrep] = useState("");
  const [roundTitle, setRoundTitle] = useState("");
  const [roundDate, setRoundDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [copied, setCopied] = useState(false);

  if (!application) return null;

  const matchScore = getMatchScore(application);
  const stageMeta = getStageMeta(application.stage);
  const draftMessage = generateFollowUpMessage(application);

  const toggleSkill = (idx: number) => {
    const nextSkills = application.skills.map((s, i) =>
      i === idx ? { ...s, matched: !s.matched } : s
    );
    onUpdate({
      ...application,
      skills: nextSkills,
      lastUpdated: new Date().toISOString().split("T")[0],
    });
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    onUpdate({
      ...application,
      skills: [...application.skills, { name: trimmed, matched: true }],
    });
    setNewSkill("");
  };

  const togglePrep = (id: string) => {
    onUpdate({
      ...application,
      prepTasks: application.prepTasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      ),
    });
  };

  const addPrep = () => {
    const trimmed = newPrep.trim();
    if (!trimmed) return;
    onUpdate({
      ...application,
      prepTasks: [
        ...application.prepTasks,
        { id: `p-${Date.now()}`, label: trimmed, done: false },
      ],
    });
    setNewPrep("");
  };

  const addRound = () => {
    const trimmed = roundTitle.trim();
    if (!trimmed) return;
    onUpdate({
      ...application,
      nextActionDate: roundDate,
      rounds: [
        ...application.rounds,
        {
          id: `r-${Date.now()}`,
          title: trimmed,
          date: roundDate,
          completed: false,
          notes: "",
        },
      ],
    });
    setRoundTitle("");
  };

  const toggleRound = (id: string) => {
    onUpdate({
      ...application,
      rounds: application.rounds.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      ),
    });
  };

  const copyFollowUp = async () => {
    try {
      await navigator.clipboard.writeText(draftMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        />

        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="relative z-10 w-full max-w-xl bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full"
        >
          {/* Drawer Header */}
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <AnimatedRing value={matchScore} size={64} strokeWidth={6} label="Fit" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                    {application.company}
                  </h2>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${stageMeta.pillClass}`}
                  >
                    {stageMeta.label}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 truncate">
                  {application.role}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {application.workMode} · {application.location}
                  </span>
                  {application.salaryRange && (
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {application.salaryRange}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Tabs */}
          <div className="px-5 pt-3 border-b border-slate-200 dark:border-slate-800 flex gap-2">
            {(
              [
                { id: "fit", label: "Role Fit & Notes" },
                {
                  id: "rounds",
                  label: `Rounds & Prep (${application.rounds.length})`,
                },
                { id: "followup", label: "Follow-Up Composer" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative pb-2.5 px-2 text-xs font-semibold transition-colors cursor-pointer ${
                  tab === item.id
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {item.label}
                {tab === item.id && (
                  <motion.span
                    layoutId="drawer-tab-underline"
                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {tab === "fit" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Stage
                    </label>
                    <select
                      value={application.stage}
                      onChange={(e) =>
                        onUpdate({
                          ...application,
                          stage: e.target.value as ApplicationStage,
                          lastUpdated: new Date().toISOString().split("T")[0],
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                    >
                      {STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Applied Date
                    </label>
                    <input
                      type="date"
                      value={application.appliedDate}
                      onChange={(e) =>
                        onUpdate({ ...application, appliedDate: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Interactive Skill Match Toggles */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-900/50">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                      Interactive Skill Match
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      Click chip to toggle matched
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {application.skills.map((skill, idx) => (
                      <motion.button
                        key={`${skill.name}-${idx}`}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleSkill(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                          skill.matched
                            ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            : "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {skill.matched ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Circle className="h-3 w-3" />
                        )}
                        {skill.name}
                      </motion.button>
                    ))}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addSkill()}
                      placeholder="Add JD skill (e.g. GraphQL)..."
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="rounded-xl bg-slate-900 dark:bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Application Strategy &amp; Notes
                  </label>
                  <textarea
                    rows={4}
                    value={application.notes}
                    onChange={(e) =>
                      onUpdate({ ...application, notes: e.target.value })
                    }
                    placeholder="Key talking points, project highlights to pitch, recruiter details..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>

                {(application.recruiterName || application.jobUrl) && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-slate-500">Contact: </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {application.recruiterName || "Hiring Team"}
                      </span>
                      {application.recruiterEmail && (
                        <span className="text-slate-500 ml-2">
                          ({application.recruiterEmail})
                        </span>
                      )}
                    </div>
                    {application.jobUrl && (
                      <a
                        href={application.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Job Post <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </>
            )}

            {tab === "rounds" && (
              <>
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Interview Rounds
                  </h3>
                  {application.rounds.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => toggleRound(r.id)}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start gap-3 hover:border-indigo-400 cursor-pointer transition-colors"
                    >
                      {r.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              r.completed
                                ? "line-through text-slate-400"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {r.title}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            {r.date}
                          </span>
                        </div>
                        {r.notes && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {r.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={roundTitle}
                      onChange={(e) => setRoundTitle(e.target.value)}
                      placeholder="New round (e.g. React Machine Coding)"
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />
                    <input
                      type="date"
                      value={roundDate}
                      onChange={(e) => setRoundDate(e.target.value)}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={addRound}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Prep Checklist
                  </h3>
                  {application.prepTasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => togglePrep(task.id)}
                      className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
                    >
                      {task.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={`text-xs ${
                          task.done
                            ? "line-through text-slate-400"
                            : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {task.label}
                      </span>
                    </button>
                  ))}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPrep}
                      onChange={(e) => setNewPrep(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addPrep()}
                      placeholder="Add prep task..."
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={addPrep}
                      className="rounded-xl bg-slate-900 dark:bg-indigo-600 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </>
            )}

            {tab === "followup" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-indigo-500" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Tailored Follow-Up Draft
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={copyFollowUp}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Message
                      </>
                    )}
                  </button>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 text-slate-800 dark:text-slate-200">
                  {draftMessage}
                </pre>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatically adapts tone based on whether you are following up on an
                  application or sending a post-interview thank-you note.
                </p>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onDelete(application.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Role
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-900 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.aside>
      </div>
    </AnimatePresence>
  );
}
