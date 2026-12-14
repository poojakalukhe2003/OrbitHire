export type ApplicationStage =
  | "wishlist"
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "rejected";

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export type PriorityLevel = "High" | "Medium" | "Low";

export type ViewMode = "board" | "table" | "timeline" | "analytics";

export interface SkillTag {
  name: string;
  matched: boolean;
}

export interface InterviewRound {
  id: string;
  title: string;
  date: string;
  completed: boolean;
  notes: string;
}

export interface PrepTask {
  id: string;
  label: string;
  done: boolean;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  workMode: WorkMode;
  salaryRange: string;
  stage: ApplicationStage;
  priority: PriorityLevel;
  appliedDate: string;
  lastUpdated: string;
  nextActionDate?: string;
  jobUrl?: string;
  recruiterName?: string;
  recruiterEmail?: string;
  source: string;
  skills: SkillTag[];
  rounds: InterviewRound[];
  prepTasks: PrepTask[];
  notes: string;
}
