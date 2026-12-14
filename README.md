# OrbitHire — Interactive Job Application Command Center

**Live Demo:** [https://orbit-hire-ten.vercel.app/](https://orbit-hire-ten.vercel.app/)  
**Repository:** [https://github.com/poojakalukhe2003/OrbitHire](https://github.com/poojakalukhe2003/OrbitHire)

**OrbitHire** is a modern, responsive **Job Application Tracker Dashboard** built with **Next.js (App Router), React 19, TypeScript, Tailwind CSS, and Framer Motion**.

Instead of a static spreadsheet or plain CRUD list, OrbitHire acts as a personal **Career Command Center**—tracking application stages, calculating a live **Search Health Index**, surfacing follow-up and interview reminders, and visualizing skill-match readiness across every role.

---

## Key Features

### 1. Career Momentum & Search Health Index
* Live **0–100% Momentum Ring** calculated dynamically from active application volume, interview-stage progression, average resume-to-JD skill match, prep checklist completion, and overdue follow-up penalties.

### 2. Smart Follow-Up & Interview Radar
* Automatically highlights time-sensitive actions:
  * Upcoming interview rounds within **3 days**
  * Applications waiting **6+ days** after applying (or **5+ days** after screening) without an update
  * Incomplete interview preparation tasks
* Clicking any radar card jumps directly to that role's detail drawer.

### 3. Interactive Pipeline Flow
* Visual stage ribbon across **Wishlist → Applied → Screening → Interview → Offer → Closed** with animated conversion bars and role counts.
* Click any stage card to filter the workspace instantly, or select **All Roles** to reset.

### 4. Four Morphing Workspace Views
* **Board View:** Drag-and-drop Kanban columns with spring animations and one-click advance buttons (`→`) for mobile and touch devices.
* **Table View:** Sortable columns (**Company**, **Stage**, **Role Fit**, **Applied Date**), inline stage dropdowns, and responsive card layout on smaller screens.
* **Timeline View:** Chronological milestone feed combining upcoming interview rounds, follow-up nudges, and logged applications.
* **Analytics View:**
  * Custom animated **SVG Donut Chart** for pipeline stage distribution
  * **Application Channels** breakdown bar chart
  * **Skill Demand & Readiness Matrix** aggregating matched vs. missing skills across all target job descriptions

### 5. Slide-Over Role Cockpit (Application Drawer)
Click any role card or table row to open a dedicated three-tab workspace:
* **Role Fit & Notes:** Toggle JD skill chips between matched and missing to update the role's animated **Fit % ring** in real time, add custom skills, update stage/dates, and save strategy notes.
* **Rounds & Prep:** Add and complete interview rounds and manage a per-role preparation checklist.
* **Follow-Up Composer:** Generates a context-aware follow-up or post-interview thank-you draft tailored to the company, role, recruiter name, and current stage—with one-click copy to clipboard.

### 6. Productivity Extras
* **Command Palette (`Ctrl + K` / `Cmd + K`):** Instant spotlight search to jump to any company, switch views, add a role, or toggle theme.
* **Instant Search & Work-Mode Filters:** Filter by company, role, location, or skill, and toggle between **All Modes**, **Remote**, **Hybrid**, and **On-site**.
* **Light & Dark Theme:** Smooth theme switching persisted in `localStorage`.
* **CSV Export & Demo Reset:** Export the filtered dataset to `job-applications.csv` (9 columns) or restore the curated sample dataset anytime.

---

## Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Next.js 16 (App Router)** | Server/Client component architecture, Turbopack bundling, and static prerendering |
| **React 19** | UI state, `useMemo` derived analytics, and `useSyncExternalStore` for hydration-safe `localStorage` sync |
| **TypeScript 5** | Strict domain modeling (`JobApplication`, `ApplicationStage`, `InterviewRound`, `SkillTag`) |
| **Tailwind CSS 4** | Utility-first responsive layout and class-based Light/Dark theming |
| **Framer Motion** | Shared-layout tab pills (`layoutId`), drawer/modal transitions (`AnimatePresence`), and spring micro-interactions |
| **Lucide React** | Crisp, lightweight SVG iconography |

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css                # Tailwind v4 setup, dark variant, grid background & scrollbars
│   ├── layout.tsx                 # Root layout, Geist fonts, and page metadata
│   └── page.tsx                   # Server entry wrapping DashboardClient in <Suspense>
├── components/
│   ├── AddApplicationModal.tsx    # Modal form for adding new job applications
│   ├── AnalyticsView.tsx          # Custom SVG donut chart, channel bars & skill matrix
│   ├── AnimatedRing.tsx           # Reusable animated circular progress gauge
│   ├── ApplicationDrawer.tsx      # Slide-over role cockpit (Fit, Rounds/Prep, Follow-Up draft)
│   ├── BoardView.tsx              # Drag-and-drop Kanban board with mobile advance controls
│   ├── CommandPalette.tsx         # Ctrl/Cmd + K quick-jump spotlight palette
│   ├── DashboardClient.tsx        # Main interactive orchestrator & localStorage external stores
│   ├── FollowUpRadar.tsx          # Urgent interview & overdue follow-up nudges panel
│   ├── PipelineFunnel.tsx         # Interactive stage flow filter ribbon
│   ├── TableView.tsx              # Sortable desktop table with mobile card fallback
│   └── TimelineView.tsx           # Chronological interview & follow-up milestone feed
├── data/
│   └── seedApplications.ts        # Curated sample frontend developer applications
├── lib/
│   └── analytics.ts               # Momentum score, nudges, skill matrix, follow-up drafts & CSV export
└── types/
    └── application.ts             # TypeScript interfaces and stage/filter union types
```

---

## Getting Started

### Prerequisites
* **Node.js 20+** and **npm**

### Run Locally
```bash
git clone https://github.com/poojakalukhe2003/OrbitHire.git
cd OrbitHire
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality Checks
```bash
npm run lint    # Run ESLint & React Compiler checks
npm run build   # Create optimized production build
```

---

## Persistence & Privacy
All application data and theme preferences are stored locally in the browser via `localStorage` (`orbithire.applications.v1` and `orbithire.theme.v1`)—requiring zero backend setup and keeping personal job-search data completely private.
