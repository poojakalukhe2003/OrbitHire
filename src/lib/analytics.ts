import { ApplicationStage, JobApplication } from "@/types/application";

export interface StageMeta {
  id: ApplicationStage;
  label: string;
  shortLabel: string;
  accent: string;
  pillClass: string;
  dotClass: string;
  borderClass: string;
}

export const STAGES: StageMeta[] = [
  {
    id: "wishlist",
    label: "Wishlist",
    shortLabel: "Wishlist",
    accent: "#64748b",
    pillClass: "bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/25",
    dotClass: "bg-slate-400",
    borderClass: "border-t-slate-400",
  },
  {
    id: "applied",
    label: "Applied",
    shortLabel: "Applied",
    accent: "#3b82f6",
    pillClass: "bg-blue-500/12 text-blue-600 dark:text-blue-300 border-blue-500/25",
    dotClass: "bg-blue-500",
    borderClass: "border-t-blue-500",
  },
  {
    id: "screening",
    label: "Screening",
    shortLabel: "Screening",
    accent: "#8b5cf6",
    pillClass: "bg-violet-500/12 text-violet-600 dark:text-violet-300 border-violet-500/25",
    dotClass: "bg-violet-500",
    borderClass: "border-t-violet-500",
  },
  {
    id: "interview",
    label: "Interviewing",
    shortLabel: "Interview",
    accent: "#f59e0b",
    pillClass: "bg-amber-500/12 text-amber-600 dark:text-amber-300 border-amber-500/25",
    dotClass: "bg-amber-500",
    borderClass: "border-t-amber-500",
  },
  {
    id: "offer",
    label: "Offer",
    shortLabel: "Offer",
    accent: "#10b981",
    pillClass: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-500/25",
    dotClass: "bg-emerald-500",
    borderClass: "border-t-emerald-500",
  },
  {
    id: "rejected",
    label: "Archived / Closed",
    shortLabel: "Closed",
    accent: "#f43f5e",
    pillClass: "bg-rose-500/12 text-rose-600 dark:text-rose-300 border-rose-500/25",
    dotClass: "bg-rose-500",
    borderClass: "border-t-rose-500",
  },
];

export function getStageMeta(stage: ApplicationStage): StageMeta {
  return STAGES.find((s) => s.id === stage) ?? STAGES[0];
}

export function daysBetween(fromIso: string, referenceIso = "2026-12-13"): number {
  const from = new Date(fromIso);
  const toDate = new Date(referenceIso);
  if (Number.isNaN(from.getTime()) || Number.isNaN(toDate.getTime())) return 0;
  const diffMs = toDate.getTime() - from.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function daysUntil(targetIso?: string, referenceIso = "2026-12-13"): number | null {
  if (!targetIso) return null;
  const target = new Date(targetIso);
  const today = new Date(referenceIso);
  if (Number.isNaN(target.getTime()) || Number.isNaN(today.getTime())) return null;
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getMatchScore(app: JobApplication): number {
  if (app.skills.length === 0) return 0;
  const matched = app.skills.filter((s) => s.matched).length;
  return Math.round((matched / app.skills.length) * 100);
}

export function needsFollowUp(app: JobApplication, referenceIso = "2026-12-13"): boolean {
  if (app.stage === "applied" && daysBetween(app.appliedDate, referenceIso) >= 6) return true;
  if (app.stage === "screening" && daysBetween(app.lastUpdated, referenceIso) >= 5) return true;
  return false;
}

export interface ActionNudge {
  id: string;
  applicationId: string;
  company: string;
  role: string;
  type: "interview" | "followup" | "prep";
  title: string;
  subtitle: string;
  urgency: "high" | "medium";
}

export function buildActionNudges(
  applications: JobApplication[],
  referenceIso = "2026-12-13"
): ActionNudge[] {
  const nudges: ActionNudge[] = [];

  for (const app of applications) {
    if (app.stage === "rejected" || app.stage === "offer") continue;

    const upcomingDays = daysUntil(app.nextActionDate, referenceIso);
    if (upcomingDays !== null && upcomingDays >= 0 && upcomingDays <= 3) {
      nudges.push({
        id: `nudge-int-${app.id}`,
        applicationId: app.id,
        company: app.company,
        role: app.role,
        type: "interview",
        title:
          upcomingDays === 0
            ? `${app.company}: Round Today`
            : upcomingDays === 1
            ? `${app.company}: Round Tomorrow`
            : `${app.company}: Round in ${upcomingDays}d`,
        subtitle: app.rounds.find((r) => !r.completed)?.title ?? "Scheduled milestone",
        urgency: "high",
      });
    } else if (needsFollowUp(app, referenceIso)) {
      const days = daysBetween(app.lastUpdated, referenceIso);
      nudges.push({
        id: `nudge-fu-${app.id}`,
        applicationId: app.id,
        company: app.company,
        role: app.role,
        type: "followup",
        title: `Follow up with ${app.company}`,
        subtitle: `${days} days since last update (${getStageMeta(app.stage).shortLabel})`,
        urgency: days >= 8 ? "high" : "medium",
      });
    } else {
      const openTasks = app.prepTasks.filter((t) => !t.done).length;
      if (app.stage === "interview" && openTasks > 0) {
        nudges.push({
          id: `nudge-prep-${app.id}`,
          applicationId: app.id,
          company: app.company,
          role: app.role,
          type: "prep",
          title: `${app.company}: ${openTasks} prep item${openTasks > 1 ? "s" : ""} left`,
          subtitle: app.prepTasks.find((t) => !t.done)?.label ?? "Review checklist",
          urgency: "medium",
        });
      }
    }
  }

  return nudges.sort((a, b) => (a.urgency === b.urgency ? 0 : a.urgency === "high" ? -1 : 1));
}

export function calculateMomentumScore(
  applications: JobApplication[],
  referenceIso = "2026-12-13"
): number {
  if (applications.length === 0) return 0;
  const active = applications.filter((a) => a.stage !== "rejected");
  const interviews = applications.filter(
    (a) => a.stage === "screening" || a.stage === "interview" || a.stage === "offer"
  ).length;
  const avgMatch =
    active.length > 0
      ? active.reduce((sum, a) => sum + getMatchScore(a), 0) / active.length
      : 0;
  const allTasks = active.flatMap((a) => a.prepTasks);
  const prepRatio =
    allTasks.length > 0
      ? allTasks.filter((t) => t.done).length / allTasks.length
      : 0.7;
  const overduePenalty = active.filter((a) => needsFollowUp(a, referenceIso)).length * 5;

  const raw =
    Math.min(35, active.length * 6) +
    Math.min(30, interviews * 8) +
    avgMatch * 0.22 +
    prepRatio * 15 -
    overduePenalty;

  return Math.max(12, Math.min(100, Math.round(raw)));
}

export function generateFollowUpMessage(app: JobApplication): string {
  const contact = app.recruiterName ? `Hi ${app.recruiterName.split(" ")[0]},` : "Hi Hiring Team,";
  const days = daysBetween(app.appliedDate);

  if (app.stage === "interview" || app.stage === "screening") {
    const latestRound = app.rounds.find((r) => r.completed)?.title ?? "our recent conversation";
    return `${contact}

Thank you for your time during ${latestRound} for the ${app.role} role at ${app.company}. I really enjoyed learning more about your frontend engineering team and architecture.

I'm excited about the opportunity to bring my React, Next.js, and TypeScript experience to ${app.company}. Please let me know if you need any additional details or code samples from my side.

Best regards,
Pooja Kalukhe`;
  }

  return `${contact}

I hope you're doing well! I applied for the ${app.role} position at ${app.company} ${days} days ago and wanted to politely follow up on the status of my application.

With hands-on experience building responsive React, Next.js, and TypeScript applications, I would love the opportunity to contribute to ${app.company}'s frontend team. Thank you for your time and consideration!

Best regards,
Pooja Kalukhe`;
}

export function getSkillGapSummary(applications: JobApplication[]) {
  const map = new Map<string, { name: string; total: number; matched: number }>();

  for (const app of applications) {
    for (const s of app.skills) {
      const key = s.name.trim();
      const existing = map.get(key) ?? { name: key, total: 0, matched: 0 };
      existing.total += 1;
      if (s.matched) existing.matched += 1;
      map.set(key, existing);
    }
  }

  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export function applicationsToCsv(applications: JobApplication[]): string {
  const headers = [
    "Company",
    "Role",
    "Stage",
    "Work Mode",
    "Location",
    "Salary",
    "Match %",
    "Applied Date",
    "Source",
  ];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = applications.map((a) =>
    [
      a.company,
      a.role,
      getStageMeta(a.stage).label,
      a.workMode,
      a.location,
      a.salaryRange,
      `${getMatchScore(a)}%`,
      a.appliedDate,
      a.source,
    ]
      .map(escape)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
