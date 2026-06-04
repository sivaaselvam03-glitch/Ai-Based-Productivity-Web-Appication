"use client";

import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart
} from "recharts";
import {
  Activity,
  Bell,
  Brain,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  LogOut,
  Gauge,
  LayoutDashboard,
  ListChecks,
  Moon,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Route,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TimerReset,
  TrendingUp,
  Trash2,
  UserRound,
  Zap,
  type LucideIcon
} from "lucide-react";
import { signOutCurrentUser } from "@/app/actions/auth";

type TaskState = "pending" | "progress" | "done";
type ChartPeriod = "Day" | "Week" | "Month";
type ScheduleStatus = "Done" | "Live" | "Next" | "Planned";

type ProductivityUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

type Toast = {
  id: number;
  title: string;
  detail: string;
};

type SearchResult = {
  key: string;
  title: string;
  detail: string;
  view: string;
  taskId?: number;
};

type TaskHistoryEntry = {
  id: number;
  action: string;
  taskTitle: string;
  detail: string;
};

type CreatorMode = "task" | "schedule" | null;

type Task = {
  id: number;
  title: string;
  category: string;
  time: string;
  priority: "High" | "Medium" | "Low";
  state: TaskState;
  estimate: string;
};

type ScheduleBlock = {
  id: number;
  time: string;
  title: string;
  detail: string;
  status: ScheduleStatus;
};

type RoadmapWeek = {
  id: number;
  week: string;
  title: string;
  items: string[];
  progress: number;
  status: TaskState;
};

type TaskDraft = {
  title: string;
  category: string;
  time: string;
  priority: Task["priority"];
  estimate: string;
};

type ScheduleDraft = {
  title: string;
  time: string;
  detail: string;
};

type PlannerResult = {
  summary: string;
  tasks: Omit<Task, "id">[];
  schedule: Omit<ScheduleBlock, "id">[];
  roadmap: RoadmapWeek[];
};

type LocalWorkspaceSnapshot = {
  version: 1;
  user: ProductivityUser;
  profileName: string;
  profileRole: string;
  theme: "light" | "dark";
  activeTool: string;
  plannerGoal: string;
  generatedPlan: string;
  tasks: Task[];
  taskHistory: TaskHistoryEntry[];
  scheduleItems: ScheduleBlock[];
  roadmapItems: RoadmapWeek[];
  roadmapGoal: string;
  chartPeriod: ChartPeriod;
  updatedAt: string;
};

const defaultTaskDraft: TaskDraft = {
  title: "",
  category: "General",
  time: "04:00 PM",
  priority: "Medium",
  estimate: "45m"
};

const defaultScheduleDraft: ScheduleDraft = {
  title: "",
  time: "20:00",
  detail: ""
};

const navItems = [
  { label: "Tasks", icon: ListChecks },
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Planner", icon: Brain },
  { label: "Calendar", icon: CalendarDays },
  { label: "Roadmap", icon: Route },
  { label: "Analytics", icon: TrendingUp }
];

const focusData = [
  { day: "Mon", planned: 5.5, actual: 4.8 },
  { day: "Tue", planned: 4.5, actual: 5.1 },
  { day: "Wed", planned: 6, actual: 5.7 },
  { day: "Thu", planned: 5, actual: 4.6 },
  { day: "Fri", planned: 4, actual: 4.9 },
  { day: "Sat", planned: 3.5, actual: 3.1 },
  { day: "Sun", planned: 2.5, actual: 2.8 }
];

const focusRhythmData: Record<
  ChartPeriod,
  Array<{ day: string; planned: number; actual: number }>
> = {
  Day: [
    { day: "6 AM", planned: 0.5, actual: 0.3 },
    { day: "8 AM", planned: 1.2, actual: 1.1 },
    { day: "10 AM", planned: 1.5, actual: 1.7 },
    { day: "12 PM", planned: 0.8, actual: 0.6 },
    { day: "2 PM", planned: 1.4, actual: 1.2 },
    { day: "4 PM", planned: 1.8, actual: 1.5 },
    { day: "6 PM", planned: 0.9, actual: 1.0 }
  ],
  Week: focusData,
  Month: [
    { day: "W1", planned: 22, actual: 20 },
    { day: "W2", planned: 25, actual: 27 },
    { day: "W3", planned: 24, actual: 21 },
    { day: "W4", planned: 28, actual: 26 }
  ]
};

const focusRhythmDescription: Record<ChartPeriod, string> = {
  Day: "Hourly planned vs actual deep work today",
  Week: "Daily planned vs actual deep work this week",
  Month: "Weekly planned vs actual deep work this month"
};

const categoryData = [
  { name: "AI study", value: 38, color: "#0f766e" },
  { name: "Coding", value: 27, color: "#2563eb" },
  { name: "Fitness", value: 18, color: "#e11d48" },
  { name: "Admin", value: 17, color: "#ca8a04" }
];

const taskData: Task[] = [
  {
    id: 1,
    title: "Revise transformers notes",
    category: "AI study",
    time: "09:00 AM",
    priority: "High",
    state: "progress",
    estimate: "90m"
  },
  {
    id: 2,
    title: "Build portfolio feature section",
    category: "Coding",
    time: "11:00 AM",
    priority: "High",
    state: "pending",
    estimate: "2h"
  },
  {
    id: 3,
    title: "Placement aptitude practice",
    category: "Career",
    time: "02:30 PM",
    priority: "Medium",
    state: "pending",
    estimate: "60m"
  },
  {
    id: 4,
    title: "Gym strength routine",
    category: "Health",
    time: "06:30 PM",
    priority: "Medium",
    state: "done",
    estimate: "50m"
  },
  {
    id: 5,
    title: "Daily reflection journal",
    category: "Mindset",
    time: "09:30 PM",
    priority: "Low",
    state: "pending",
    estimate: "15m"
  }
];

const scheduleBlocks: ScheduleBlock[] = [
  {
    id: 1,
    time: "07:30",
    title: "Morning planning",
    detail: "Review AI plan, select top 3 outcomes",
    status: "Done"
  },
  {
    id: 2,
    time: "09:00",
    title: "Deep work: ML concepts",
    detail: "Transformers revision and flashcards",
    status: "Live"
  },
  {
    id: 3,
    time: "11:00",
    title: "Portfolio build sprint",
    detail: "Ship dashboard cards and responsive polish",
    status: "Next"
  },
  {
    id: 4,
    time: "14:30",
    title: "Placement prep",
    detail: "Quant practice and error log",
    status: "Planned"
  },
  {
    id: 5,
    time: "18:30",
    title: "Health block",
    detail: "Gym, hydration check, recovery notes",
    status: "Planned"
  }
];

const roadmap: RoadmapWeek[] = [
  {
    id: 1,
    week: "Week 1",
    title: "Core routine",
    items: ["Python drills", "Linear algebra refresh", "Daily coding habit"],
    progress: 84,
    status: "progress"
  },
  {
    id: 2,
    week: "Week 2",
    title: "Data workflow",
    items: ["NumPy practice", "Pandas projects", "EDA notebook"],
    progress: 62,
    status: "progress"
  },
  {
    id: 3,
    week: "Week 3",
    title: "Model building",
    items: ["Regression", "Classification", "Evaluation metrics"],
    progress: 38,
    status: "progress"
  }
];

const habitHeat = [
  3, 4, 2, 4, 5, 3, 2, 4, 5, 5, 3, 1, 2, 4, 3, 4, 5, 5, 2, 3, 4, 4, 5, 3,
  2, 5, 5, 4, 3, 2, 4, 5, 3, 4, 5
];

const priorityStyle = {
  High: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/12 dark:text-rose-200 dark:ring-rose-400/20",
  Medium:
    "bg-yellow-50 text-yellow-700 ring-yellow-200 dark:bg-yellow-500/12 dark:text-yellow-200 dark:ring-yellow-400/20",
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/12 dark:text-emerald-200 dark:ring-emerald-400/20"
};

const stateLabels: Record<TaskState, string> = {
  pending: "Pending",
  progress: "In Progress",
  done: "Completed"
};

const stateStyle: Record<TaskState, string> = {
  pending:
    "border-neutral-200 bg-white text-neutral-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200",
  progress:
    "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-100",
  done: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-100"
};

const toneStyle: Record<string, string> = {
  mint: "bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-200",
  cobalt: "bg-blue-50 text-blue-700 dark:bg-blue-400/10 dark:text-blue-200",
  coral: "bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-200",
  sun: "bg-yellow-50 text-yellow-700 dark:bg-yellow-400/10 dark:text-yellow-200"
};

const viewMeta: Record<
  string,
  {
    eyebrow: string;
    title: string;
    description: string;
    icon: LucideIcon;
  }
> = {
  Dashboard: {
    eyebrow: "Command center",
    title: "Your productivity operating system",
    description:
      "A single view for planning, task execution, progress tracking, and AI recommendations.",
    icon: LayoutDashboard
  },
  Planner: {
    eyebrow: "AI scheduler",
    title: "Convert a goal into a clean execution plan",
    description:
      "Describe what you want to achieve and let the planner shape tasks, time blocks, and next decisions.",
    icon: Brain
  },
  Tasks: {
    eyebrow: "Workflow",
    title: "Move work through a simple priority board",
    description:
      "Track pending, in-progress, and completed work without turning the app into a manual chore.",
    icon: ListChecks
  },
  Calendar: {
    eyebrow: "Time blocking",
    title: "See the day as protected focus blocks",
    description:
      "Review your schedule, spot conflicts, and keep deep work from getting swallowed by noise.",
    icon: CalendarDays
  },
  Roadmap: {
    eyebrow: "Weekly path",
    title: "Follow an adaptive learning roadmap",
    description:
      "Break long goals into week-sized milestones with measurable progress and daily outcomes.",
    icon: Route
  },
  Analytics: {
    eyebrow: "Insights",
    title: "Understand your focus patterns",
    description:
      "Compare planned and actual effort, see where time goes, and improve the next schedule.",
    icon: TrendingUp
  }
};

function cn(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function maxStoredId(items: Array<{ id: number }>) {
  return items.reduce((maxId, item) => Math.max(maxId, item.id), 0);
}

function storageKeyForUser(identifier: string) {
  const safeIdentifier = identifier.trim().toLowerCase().replace(/[^a-z0-9+@._-]/g, "-");
  return `ai-productivity-workspace:${safeIdentifier || "local-user"}`;
}

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

function ChartPlaceholder({ label }: { label: string }) {
  return (
    <div className="grid h-full min-h-[180px] place-items-center rounded-lg bg-neutral-50 text-sm text-neutral-500 dark:bg-black/15 dark:text-neutral-400">
      <div className="flex items-center gap-2">
        <RefreshCw className="h-4 w-4 animate-spin" />
        {label}
      </div>
    </div>
  );
}

function buildRoadmapFromGoal(goal: string): RoadmapWeek[] {
  const normalizedGoal = goal.toLowerCase();
  const aiEngineerRoadmap = [
    {
      title: "Python, Git, and developer setup",
      items: ["Python syntax and OOP", "Git/GitHub workflow", "Virtual environments and notebooks"]
    },
    {
      title: "Math for machine learning",
      items: ["Linear algebra basics", "Probability and statistics", "Gradient descent intuition"]
    },
    {
      title: "Data handling and analysis",
      items: ["NumPy and Pandas", "SQL fundamentals", "EDA with real datasets"]
    },
    {
      title: "Classical machine learning",
      items: ["Regression and classification", "Scikit-learn pipelines", "Model evaluation metrics"]
    },
    {
      title: "Deep learning with PyTorch",
      items: ["Tensors and autograd", "Neural network training loop", "CNN or tabular deep learning project"]
    },
    {
      title: "NLP and transformers",
      items: ["Tokenization and embeddings", "Transformer architecture", "Fine-tune a small model"]
    },
    {
      title: "LLM app development",
      items: ["Prompting patterns", "OpenAI-style API integration", "Structured outputs and tool calling"]
    },
    {
      title: "RAG systems",
      items: ["Embeddings and chunking", "Vector database search", "Build a document Q&A app"]
    },
    {
      title: "Backend and MLOps basics",
      items: ["FastAPI model endpoints", "Docker containers", "Logging and experiment tracking"]
    },
    {
      title: "Deployment and monitoring",
      items: ["Deploy an AI API", "Add evaluation tests", "Monitor latency and failures"]
    },
    {
      title: "Portfolio AI project",
      items: ["Choose one practical AI problem", "Ship a polished project", "Write a case study"]
    },
    {
      title: "Interview and job readiness",
      items: ["ML interview questions", "System design for AI apps", "Resume and GitHub cleanup"]
    }
  ];

  const dataScienceRoadmap = [
    {
      title: "Python and statistics foundations",
      items: ["Python data types and functions", "Descriptive statistics", "Probability basics"]
    },
    {
      title: "Data analysis workflow",
      items: ["NumPy arrays", "Pandas cleaning", "Exploratory notebooks"]
    },
    {
      title: "Visualization and storytelling",
      items: ["Matplotlib and Seaborn", "Dashboard basics", "Insight writing practice"]
    },
    {
      title: "Machine learning fundamentals",
      items: ["Regression", "Classification", "Train/test evaluation"]
    },
    {
      title: "Capstone project",
      items: ["Pick a real dataset", "Build an end-to-end model", "Publish the project"]
    },
    {
      title: "Placement preparation",
      items: ["SQL practice", "Case study questions", "Resume and portfolio polish"]
    }
  ];

  const genericRoadmap = [
    {
      title: `${goal} scope and setup`,
      items: ["Define success criteria", "Choose resources", "Create daily time blocks"]
    },
    {
      title: `${goal} fundamentals`,
      items: ["Study core concepts", "Practice basics", "Track weak areas"]
    },
    {
      title: `${goal} guided practice`,
      items: ["Complete structured exercises", "Build a small project", "Review feedback"]
    },
    {
      title: `${goal} independent project`,
      items: ["Pick a real problem", "Build a usable version", "Document decisions"]
    },
    {
      title: `${goal} polish and review`,
      items: ["Fix gaps", "Improve presentation", "Prepare next milestone"]
    }
  ];

  const template =
    normalizedGoal.includes("ai engineer") ||
    normalizedGoal.includes("ai developer") ||
    normalizedGoal.includes("machine learning engineer") ||
    normalizedGoal.includes("ml engineer") ||
    normalizedGoal.includes("llm")
      ? aiEngineerRoadmap
      : normalizedGoal.includes("data science") || normalizedGoal.includes("data scientist")
        ? dataScienceRoadmap
        : genericRoadmap;

  return template.map((week, index) => ({
    id: index + 1,
    week: `Week ${index + 1}`,
    title: week.title,
    items: week.items,
    progress: 0,
    status: "pending"
  }));
}

function buildPlannerFromGoal(goal: string): PlannerResult {
  const normalizedGoal = goal.toLowerCase();
  const isAiGoal =
    normalizedGoal.includes("ai engineer") ||
    normalizedGoal.includes("ai developer") ||
    normalizedGoal.includes("machine learning") ||
    normalizedGoal.includes("ml engineer") ||
    normalizedGoal.includes("llm");
  const isPlacementGoal =
    normalizedGoal.includes("placement") ||
    normalizedGoal.includes("interview") ||
    normalizedGoal.includes("job");

  const roadmap = buildRoadmapFromGoal(goal);

  if (isAiGoal) {
    return {
      summary:
        "AI plan applied: Python/ML foundations, LLM practice, RAG project work, and interview preparation are now scheduled as actionable work.",
      tasks: [
        {
          title: "Build Python + Git foundation",
          category: "AI roadmap",
          time: "09:00 AM",
          priority: "High",
          state: "pending",
          estimate: "90m"
        },
        {
          title: "Study ML math and model evaluation",
          category: "Machine learning",
          time: "11:00 AM",
          priority: "High",
          state: "pending",
          estimate: "2h"
        },
        {
          title: "Create RAG document Q&A project",
          category: "LLM project",
          time: "04:00 PM",
          priority: "High",
          state: "pending",
          estimate: "2h"
        }
      ],
      schedule: [
        {
          time: "09:00",
          title: "AI foundation sprint",
          detail: "Python, Git, notebooks, and one coding drill.",
          status: "Planned"
        },
        {
          time: "11:00",
          title: "ML concept block",
          detail: "Math intuition, scikit-learn workflow, and evaluation notes.",
          status: "Planned"
        },
        {
          time: "16:00",
          title: "LLM project build",
          detail: "Embeddings, retrieval, prompts, and a working app prototype.",
          status: "Planned"
        }
      ],
      roadmap
    };
  }

  if (isPlacementGoal) {
    return {
      summary:
        "Placement plan applied: aptitude, DSA, project revision, and interview practice were converted into tasks and schedule blocks.",
      tasks: [
        {
          title: "Solve aptitude and reasoning set",
          category: "Placement",
          time: "08:30 AM",
          priority: "High",
          state: "pending",
          estimate: "60m"
        },
        {
          title: "DSA practice: arrays and strings",
          category: "Coding",
          time: "10:30 AM",
          priority: "High",
          state: "pending",
          estimate: "90m"
        },
        {
          title: "Revise resume project stories",
          category: "Interview",
          time: "07:00 PM",
          priority: "Medium",
          state: "pending",
          estimate: "45m"
        }
      ],
      schedule: [
        {
          time: "08:30",
          title: "Aptitude practice",
          detail: "Timed quantitative and reasoning practice with error log.",
          status: "Planned"
        },
        {
          time: "10:30",
          title: "DSA deep work",
          detail: "Arrays, strings, and one mock coding round.",
          status: "Planned"
        },
        {
          time: "19:00",
          title: "Interview story review",
          detail: "STAR answers, resume bullets, and project explanation.",
          status: "Planned"
        }
      ],
      roadmap
    };
  }

  return {
    summary:
      "Goal plan applied: your objective was converted into a focused task list, daily schedule blocks, and a week-by-week roadmap.",
    tasks: [
      {
        title: `Define success criteria for ${goal}`,
        category: "Goal",
        time: "09:00 AM",
        priority: "High",
        state: "pending",
        estimate: "45m"
      },
      {
        title: `Practice core skill for ${goal}`,
        category: "Practice",
        time: "11:00 AM",
        priority: "High",
        state: "pending",
        estimate: "90m"
      },
      {
        title: `Review progress on ${goal}`,
        category: "Review",
        time: "08:30 PM",
        priority: "Medium",
        state: "pending",
        estimate: "30m"
      }
    ],
    schedule: [
      {
        time: "09:00",
        title: "Goal setup",
        detail: `Define milestones, resources, and blockers for ${goal}.`,
        status: "Planned"
      },
      {
        time: "11:00",
        title: "Deep practice",
        detail: `Work on the highest-value skill for ${goal}.`,
        status: "Planned"
      },
      {
        time: "20:30",
        title: "Daily review",
        detail: "Log progress, missed work, and tomorrow's first action.",
        status: "Planned"
      }
    ],
    roadmap
  };
}


type WorkspaceViewProps = {
  activeView: string;
  chartsReady: boolean;
  tasks: Task[];
  scheduleItems: ScheduleBlock[];
  roadmapItems: RoadmapWeek[];
  roadmapGoal: string;
  setRoadmapGoal: (goal: string) => void;
  taskHistory: TaskHistoryEntry[];
  stopwatchSeconds: number;
  stopwatchRunning: boolean;
  activeStopwatchTask: string;
  plannerGoal: string;
  setPlannerGoal: (goal: string) => void;
  generatedPlan: string;
  isPlanning: boolean;
  handleGeneratePlan: () => void;
  selectedTask: number;
  setSelectedTask: (taskId: number) => void;
  onAddTask: (source: string) => void;
  onSaveGoal: () => void;
  onStartFocusSession: (task: Task) => void;
  onResolveConflicts: () => void;
  onChangeTaskState: (taskId: number, state: TaskState) => void;
  onRemoveTask: (taskId: number) => void;
  onAddScheduleBlock: () => void;
  onCompleteScheduleBlock: (blockId: number) => void;
  onRemoveScheduleBlock: (blockId: number) => void;
  onGenerateRoadmap: () => void;
  onCompleteRoadmapWeek: (weekId: number) => void;
  onPendingRoadmapWeek: (weekId: number) => void;
  onRemoveRoadmapWeek: (weekId: number) => void;
  onStartStopwatch: (task?: Task) => void;
  onPauseStopwatch: () => void;
  onResetStopwatch: () => void;
};

function WorkspaceView({
  activeView,
  chartsReady,
  tasks,
  scheduleItems,
  roadmapItems,
  roadmapGoal,
  setRoadmapGoal,
  taskHistory,
  stopwatchSeconds,
  stopwatchRunning,
  activeStopwatchTask,
  plannerGoal,
  setPlannerGoal,
  generatedPlan,
  isPlanning,
  handleGeneratePlan,
  selectedTask,
  setSelectedTask,
  onAddTask,
  onSaveGoal,
  onStartFocusSession,
  onResolveConflicts,
  onChangeTaskState,
  onRemoveTask,
  onAddScheduleBlock,
  onCompleteScheduleBlock,
  onRemoveScheduleBlock,
  onGenerateRoadmap,
  onCompleteRoadmapWeek,
  onPendingRoadmapWeek,
  onRemoveRoadmapWeek,
  onStartStopwatch,
  onPauseStopwatch,
  onResetStopwatch
}: WorkspaceViewProps) {
  const meta = viewMeta[activeView] ?? viewMeta.Dashboard;
  const Icon = meta.icon;
  const selected = tasks.find((task) => task.id === selectedTask) ?? tasks[0] ?? taskData[0];

  return (
    <motion.div
      key={activeView}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="space-y-5"
    >
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-white/[0.04] sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase text-teal-700 dark:bg-teal-400/10 dark:text-teal-200">
              <Icon className="h-3.5 w-3.5" />
              {meta.eyebrow}
            </span>
            <h2 className="mt-4 max-w-3xl text-2xl font-semibold sm:text-3xl">
              {meta.title}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              {meta.description}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center sm:min-w-[330px]">
            {[
              ["Plan", "Auto"],
              ["Focus", "4.8h"],
              ["Review", "9:30"]
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-4 dark:border-white/10 dark:bg-black/15"
              >
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
                <p className="mt-1 text-lg font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeView === "Planner" && (
        <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">Natural language planner</h3>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  Start with the outcome. The planner handles the structure.
                </p>
              </div>
              <Sparkles className="h-5 w-5 text-teal-600 dark:text-teal-200" />
            </div>
            <textarea
              value={plannerGoal}
              onChange={(event) => setPlannerGoal(event.target.value)}
              rows={5}
              className="mt-5 w-full resize-none rounded-lg border border-neutral-200 bg-paper p-4 text-sm leading-6 text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={handleGeneratePlan}
                disabled={isPlanning}
                className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-70 dark:bg-white dark:text-ink"
              >
                {isPlanning ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate schedule
              </button>
              <button
                onClick={onSaveGoal}
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700 dark:border-white/10 dark:text-neutral-200"
              >
                Save as goal
              </button>
            </div>
            <div className="mt-5 rounded-lg border border-teal-100 bg-teal-50 p-4 text-sm leading-6 text-teal-900 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-100">
              {generatedPlan}
            </div>
          </section>

          <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <h3 className="text-lg font-semibold">Generated blocks</h3>
            <div className="mt-4 space-y-3">
              {scheduleItems.slice(1, 4).map((block) => (
                <div
                  key={block.id}
                  className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-white/10 dark:bg-black/15"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{block.title}</p>
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-neutral-600 ring-1 ring-neutral-200 dark:bg-white/10 dark:text-neutral-300 dark:ring-white/10">
                      {block.time}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                    {block.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeView === "Tasks" && (
        <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
          <section className="grid gap-3 md:grid-cols-3">
            {(["pending", "progress", "done"] as TaskState[]).map((state) => (
              <div
                key={state}
                className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold">{stateLabels[state]}</h3>
                  <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                    {tasks.filter((task) => task.state === state).length}
                  </span>
                </div>
                <div className="space-y-3">
                  {tasks
                    .filter((task) => task.state === state)
                    .map((task) => (
                      <button
                        key={task.id}
                        onClick={() => setSelectedTask(task.id)}
                        className={cn(
                          "w-full rounded-lg border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm",
                          stateStyle[state],
                          selectedTask === task.id &&
                            "ring-2 ring-teal-500 ring-offset-2 ring-offset-white dark:ring-offset-[#111315]"
                        )}
                      >
                        <p className="font-semibold leading-5">{task.title}</p>
                        <div className="mt-3 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                          <span>{task.time}</span>
                          <span>{task.estimate}</span>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </section>

          <aside className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <h3 className="text-lg font-semibold">Selected task</h3>
            <p className="mt-4 text-xl font-semibold">{selected.title}</p>
            <div className="mt-4 grid gap-3 text-sm">
              {[
                ["Category", selected.category],
                ["Priority", selected.priority],
                ["Status", stateLabels[selected.state]],
                ["Start time", selected.time],
                ["Estimate", selected.estimate]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2 dark:bg-black/15"
                >
                  <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                onClick={() => onChangeTaskState(selected.id, "done")}
                disabled={selected.state === "done"}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                Complete
              </button>
              <button
                onClick={() => onChangeTaskState(selected.id, "pending")}
                disabled={selected.state === "pending"}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/[0.04]"
              >
                <ListChecks className="h-4 w-4" />
                Pending
              </button>
            </div>
            <button
              onClick={() => onStartFocusSession(selected)}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white"
            >
              Start focus session
              <TimerReset className="h-4 w-4" />
            </button>
            <button
              onClick={() => onAddTask("task workspace")}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-700 dark:border-white/10 dark:text-neutral-200"
            >
              Add another task
              <Plus className="h-4 w-4" />
            </button>
            <button
              onClick={() => onRemoveTask(selected.id)}
              disabled={tasks.length <= 1}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200 dark:hover:bg-rose-400/15"
            >
              Remove task
            </button>

            <section className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-white/10 dark:bg-black/15">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">Stopwatch</h3>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    {activeStopwatchTask || "No active focus task"}
                  </p>
                </div>
                <p className="font-mono text-2xl font-semibold">
                  {formatDuration(stopwatchSeconds)}
                </p>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  onClick={() => onStartStopwatch(selected)}
                  className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                >
                  Start
                </button>
                <button
                  onClick={onPauseStopwatch}
                  disabled={!stopwatchRunning}
                  className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
                >
                  Pause
                </button>
                <button
                  onClick={onResetStopwatch}
                  className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-white dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
                >
                  Reset
                </button>
              </div>
            </section>

            <section className="mt-5 rounded-lg border border-neutral-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">Task history</h3>
                <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-500 dark:bg-white/10 dark:text-neutral-300">
                  {taskHistory.length}
                </span>
              </div>
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {taskHistory.length ? (
                  taskHistory.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-lg bg-neutral-50 p-3 text-sm dark:bg-black/15"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{entry.action}</p>
                        <span className="text-xs text-neutral-400">#{entry.id}</span>
                      </div>
                      <p className="mt-1 text-neutral-700 dark:text-neutral-200">
                        {entry.taskTitle}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                        {entry.detail}
                      </p>
                    </article>
                  ))
                ) : (
                  <p className="rounded-lg bg-neutral-50 p-3 text-sm text-neutral-500 dark:bg-black/15 dark:text-neutral-400">
                    Task changes will appear here after you add, complete, focus,
                    or remove tasks.
                  </p>
                )}
              </div>
            </section>
          </aside>
        </div>
      )}

      {activeView === "Calendar" && (
        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">Today timeline</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={onAddScheduleBlock}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Add block
                </button>
                <button
                  onClick={onResolveConflicts}
                  className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-semibold text-neutral-700 dark:border-white/10 dark:text-neutral-200"
                >
                  Resolve conflicts
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {scheduleItems.map((block) => (
                <div
                  key={block.id}
                  className="grid gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-white/10 dark:bg-black/15 sm:grid-cols-[64px_1fr_auto]"
                >
                  <p className="font-semibold text-neutral-500 dark:text-neutral-400">
                    {block.time}
                  </p>
                  <div>
                    <p className="font-semibold">{block.title}</p>
                    <p className="mt-1 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                      {block.detail}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span
                      className={cn(
                        "h-fit rounded-full px-2.5 py-1 text-xs font-semibold",
                        block.status === "Live"
                          ? "bg-teal-600 text-white"
                          : "bg-white text-neutral-600 ring-1 ring-neutral-200 dark:bg-white/10 dark:text-neutral-300 dark:ring-white/10"
                      )}
                    >
                      {block.status}
                    </span>
                    <button
                      onClick={() => onCompleteScheduleBlock(block.id)}
                      disabled={block.status === "Done"}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Complete
                    </button>
                    <button
                      onClick={() => onRemoveScheduleBlock(block.id)}
                      disabled={scheduleItems.length <= 1}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <h3 className="text-lg font-semibold">Week load</h3>
            <div className="mt-5 space-y-3">
              {focusData.map((day) => (
                <div key={day.day}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span>{day.day}</span>
                    <span className="font-semibold">{day.actual}h</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{ width: `${Math.min(day.actual * 14, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {activeView === "Roadmap" && (
        <div className="space-y-5">
          <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
              <label className="grid gap-2">
                <span className="text-sm font-semibold">
                  What roadmap do you want?
                </span>
                <textarea
                  value={roadmapGoal}
                  onChange={(event) => setRoadmapGoal(event.target.value)}
                  rows={3}
                  placeholder="Example: Become AI engineer in 6 months"
                  className="resize-none rounded-lg border border-neutral-200 bg-paper p-3 text-sm leading-6 text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                />
              </label>
              <button
                onClick={onGenerateRoadmap}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                <Sparkles className="h-4 w-4" />
                Generate roadmap
              </button>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-3">
            {roadmapItems.map((week) => (
              <article
                key={week.id}
                className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold uppercase text-teal-700 dark:text-teal-200">
                    {week.week}
                  </p>
                  <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                    {stateLabels[week.status]}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-semibold">{week.title}</h3>
                <ul className="mt-4 space-y-3">
                  {week.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300"
                    >
                      <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-200" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: `${week.progress}%` }}
                  />
                </div>
                <p className="mt-2 text-sm font-semibold">{week.progress}% complete</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <button
                    onClick={() => onCompleteRoadmapWeek(week.id)}
                    disabled={week.status === "done"}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Complete
                  </button>
                  <button
                    onClick={() => onPendingRoadmapWeek(week.id)}
                    disabled={week.status === "pending"}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/[0.04]"
                  >
                    <ListChecks className="h-3.5 w-3.5" />
                    Pending
                  </button>
                  <button
                    onClick={() => onRemoveRoadmapWeek(week.id)}
                    disabled={roadmapItems.length <= 1}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {activeView === "Analytics" && (
        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
            <h3 className="text-lg font-semibold">Planned vs actual focus</h3>
            <div className="mt-5 h-[320px]">
              {chartsReady ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={focusData} margin={{ left: -16, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} width={38} />
                    <Tooltip />
                    <Bar dataKey="actual" fill="#0f766e" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="planned" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <ChartPlaceholder label="Preparing analytics chart" />
              )}
            </div>
          </section>

          <aside className="space-y-5">
            <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
              <h3 className="text-lg font-semibold">Time split</h3>
              <div className="mt-4 h-[220px]">
                {chartsReady ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={86}
                        paddingAngle={4}
                      >
                        {categoryData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <ChartPlaceholder label="Preparing time split" />
                )}
              </div>
            </section>
            <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
              <h3 className="text-lg font-semibold">AI insight</h3>
              <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                Your strongest focus window is before lunch. Move the toughest
                study block earlier and keep admin work after 4 PM.
              </p>
            </section>
          </aside>
        </div>
      )}
    </motion.div>
  );
}

export function ProductivityApp({ user }: { user: ProductivityUser }) {
  const accountName =
    user.name?.trim() || user.email?.split("@")[0] || "Mobile user";
  const accountEmail = user.email?.trim() || "Mobile account";
  const isPhoneAccount = /^\+?\d{10,15}$/.test(accountEmail);
  const accountDetail = isPhoneAccount
    ? `Signed in with mobile ${accountEmail}.`
    : `Signed in as ${accountEmail}.`;
  const workspaceStorageKey = storageKeyForUser(accountEmail);
  const [activeView, setActiveView] = useState("Tasks");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [focusMode, setFocusMode] = useState(false);
  const [chartsReady, setChartsReady] = useState(false);
  const [plannerGoal, setPlannerGoal] = useState(
    "Learn Data Science in 3 months while preparing for placements"
  );
  const [generatedPlan, setGeneratedPlan] = useState(
    "Balanced plan ready: 2 deep work blocks, 1 placement practice block, and one recovery habit."
  );
  const [isPlanning, setIsPlanning] = useState(false);
  const [selectedTask, setSelectedTask] = useState(1);
  const [tasks, setTasks] = useState<Task[]>(taskData);
  const [taskHistory, setTaskHistory] = useState<TaskHistoryEntry[]>([]);
  const [scheduleItems, setScheduleItems] = useState<ScheduleBlock[]>(scheduleBlocks);
  const [roadmapItems, setRoadmapItems] = useState<RoadmapWeek[]>(roadmap);
  const [roadmapGoal, setRoadmapGoal] = useState("");
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>("Week");
  const [toast, setToast] = useState<Toast | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [profileName, setProfileName] = useState(accountName);
  const [profileRole, setProfileRole] = useState("Owner");
  const [profileDraftName, setProfileDraftName] = useState(accountName);
  const [profileDraftRole, setProfileDraftRole] = useState("Owner");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTool, setActiveTool] = useState("Pomodoro");
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [activeStopwatchTask, setActiveStopwatchTask] = useState("");
  const [scheduleUpdated, setScheduleUpdated] = useState(false);
  const [creatorMode, setCreatorMode] = useState<CreatorMode>(null);
  const [taskDraft, setTaskDraft] = useState<TaskDraft>(defaultTaskDraft);
  const [scheduleDraft, setScheduleDraft] =
    useState<ScheduleDraft>(defaultScheduleDraft);
  const [taskCreateSource, setTaskCreateSource] = useState("manual");
  const [workspaceHydrated, setWorkspaceHydrated] = useState(false);
  const toastIdRef = useRef(0);
  const taskIdRef = useRef(taskData.length + 1);
  const scheduleIdRef = useRef(scheduleBlocks.length + 1);
  const historyIdRef = useRef(0);

  useEffect(() => {
    let active = true;

    window.queueMicrotask(() => {
      if (!active) {
        return;
      }

      setWorkspaceHydrated(false);
      setTheme("light");
      setPlannerGoal("Learn Data Science in 3 months while preparing for placements");
      setGeneratedPlan(
        "Balanced plan ready: 2 deep work blocks, 1 placement practice block, and one recovery habit."
      );
      setSelectedTask(1);
      setTasks(taskData);
      setTaskHistory([]);
      setScheduleItems(scheduleBlocks);
      setRoadmapItems(roadmap);
      setRoadmapGoal("");
      setChartPeriod("Week");
      setProfileName(accountName);
      setProfileRole("Owner");
      setProfileDraftName(accountName);
      setProfileDraftRole("Owner");
      setActiveTool("Pomodoro");
      taskIdRef.current = taskData.length + 1;
      scheduleIdRef.current = scheduleBlocks.length + 1;
      historyIdRef.current = 0;

      try {
        const storedWorkspace = window.localStorage.getItem(workspaceStorageKey);

        if (!storedWorkspace) {
          setWorkspaceHydrated(true);
          return;
        }

        const parsedWorkspace = JSON.parse(
          storedWorkspace
        ) as Partial<LocalWorkspaceSnapshot>;
        const storedTasks = Array.isArray(parsedWorkspace.tasks)
          ? parsedWorkspace.tasks
          : taskData;
        const storedSchedule = Array.isArray(parsedWorkspace.scheduleItems)
          ? parsedWorkspace.scheduleItems
          : scheduleBlocks;
        const storedRoadmap = Array.isArray(parsedWorkspace.roadmapItems)
          ? parsedWorkspace.roadmapItems
          : roadmap;
        const storedHistory = Array.isArray(parsedWorkspace.taskHistory)
          ? parsedWorkspace.taskHistory
          : [];

        setTheme(parsedWorkspace.theme === "dark" ? "dark" : "light");
        setPlannerGoal(
          parsedWorkspace.plannerGoal ||
            "Learn Data Science in 3 months while preparing for placements"
        );
        setGeneratedPlan(
          parsedWorkspace.generatedPlan ||
            "Balanced plan ready: 2 deep work blocks, 1 placement practice block, and one recovery habit."
        );
        setTasks(storedTasks);
        setTaskHistory(storedHistory);
        setScheduleItems(storedSchedule);
        setRoadmapItems(storedRoadmap);
        setRoadmapGoal(parsedWorkspace.roadmapGoal || "");
        setChartPeriod(parsedWorkspace.chartPeriod ?? "Week");
        setProfileName(parsedWorkspace.profileName || accountName);
        setProfileRole(parsedWorkspace.profileRole || "Owner");
        setProfileDraftName(parsedWorkspace.profileName || accountName);
        setProfileDraftRole(parsedWorkspace.profileRole || "Owner");
        setActiveTool(parsedWorkspace.activeTool || "Pomodoro");
        setSelectedTask(storedTasks[0]?.id ?? 1);
        taskIdRef.current = maxStoredId(storedTasks) + 1;
        scheduleIdRef.current = maxStoredId(storedSchedule) + 1;
        historyIdRef.current = maxStoredId(storedHistory) + 1;
      } catch {
        window.localStorage.removeItem(workspaceStorageKey);
      } finally {
        setWorkspaceHydrated(true);
      }
    });

    return () => {
      active = false;
    };
  }, [accountEmail, accountName, workspaceStorageKey]);

  useEffect(() => {
    if (!workspaceHydrated) {
      return;
    }

    const snapshot: LocalWorkspaceSnapshot = {
      version: 1,
      user,
      profileName,
      profileRole,
      theme,
      activeTool,
      plannerGoal,
      generatedPlan,
      tasks,
      taskHistory,
      scheduleItems,
      roadmapItems,
      roadmapGoal,
      chartPeriod,
      updatedAt: new Date().toISOString()
    };

    window.localStorage.setItem(workspaceStorageKey, JSON.stringify(snapshot));
  }, [
    activeTool,
    chartPeriod,
    generatedPlan,
    plannerGoal,
    profileName,
    profileRole,
    roadmapGoal,
    roadmapItems,
    scheduleItems,
    taskHistory,
    tasks,
    theme,
    user,
    workspaceHydrated,
    workspaceStorageKey
  ]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setChartsReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!stopwatchRunning) {
      return;
    }

    const timer = window.setInterval(() => {
      setStopwatchSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [stopwatchRunning]);

  const completion = useMemo(() => {
    const done = tasks.filter((task) => task.state === "done").length;
    return Math.round((done / tasks.length) * 100);
  }, [tasks]);

  const completedTaskCount = useMemo(
    () => tasks.filter((task) => task.state === "done").length,
    [tasks]
  );

  const scheduleCompletion = useMemo(() => {
    const done = scheduleItems.filter((block) => block.status === "Done").length;
    return Math.round((done / scheduleItems.length) * 100);
  }, [scheduleItems]);

  const roadmapCompletion = useMemo(() => {
    const total = roadmapItems.reduce((sum, week) => sum + week.progress, 0);
    return Math.round(total / roadmapItems.length);
  }, [roadmapItems]);

  const productivityScore = useMemo(
    () =>
      Math.round(
        completion * 0.45 +
          scheduleCompletion * 0.3 +
          roadmapCompletion * 0.2 +
          (focusMode ? 5 : 0)
      ),
    [completion, focusMode, roadmapCompletion, scheduleCompletion]
  );

  const focusHours = useMemo(() => {
    const estimateHours = tasks.reduce((total, task) => {
      const numeric = Number.parseFloat(task.estimate);
      if (Number.isNaN(numeric)) {
        return total;
      }
      return total + (task.estimate.toLowerCase().includes("h") ? numeric : numeric / 60);
    }, 0);

    return Math.max(estimateHours, 0.5).toFixed(1);
  }, [tasks]);

  const selectedFocusData = focusRhythmData[chartPeriod];

  const metricCards = useMemo(
    () => [
      {
        label: "Productivity score",
        value: String(productivityScore),
        suffix: "/100",
        delta: `${scheduleCompletion}% schedule completion`,
        icon: Gauge,
        tone: "mint"
      },
      {
        label: "Focus hours",
        value: focusHours,
        suffix: "h",
        delta: focusMode ? "focus mode active" : "planned from task estimates",
        icon: TimerReset,
        tone: "cobalt"
      },
      {
        label: "Tasks completed",
        value: String(completedTaskCount),
        suffix: "",
        delta: `${completion}% task completion`,
        icon: CheckCircle2,
        tone: "coral"
      },
      {
        label: "Roadmap progress",
        value: String(roadmapCompletion),
        suffix: "%",
        delta: `${roadmapItems.length} roadmap weeks`,
        icon: Route,
        tone: "sun"
      }
    ],
    [
      completedTaskCount,
      completion,
      focusHours,
      focusMode,
      productivityScore,
      roadmapCompletion,
      roadmapItems.length,
      scheduleCompletion
    ]
  );

  const dynamicRecommendations = useMemo(() => {
    const pendingHighPriority = tasks.filter(
      (task) => task.priority === "High" && task.state !== "done"
    );
    const liveBlock = scheduleItems.find((block) => block.status === "Live");
    const nextRoadmapWeek = roadmapItems.find((week) => week.status !== "done");

    return [
      pendingHighPriority.length
        ? `Start with "${pendingHighPriority[0].title}" because it is the highest-impact unfinished task.`
        : "All high-priority tasks are complete. Use the next block for review or recovery.",
      liveBlock
        ? `Current schedule focus: ${liveBlock.title}. Finish it before adding new work.`
        : "No live block is active. Pick one planned schedule block and start a focus session.",
      nextRoadmapWeek
        ? `Roadmap next step: ${nextRoadmapWeek.week} - ${nextRoadmapWeek.title}.`
        : "Roadmap is complete. Generate the next goal roadmap."
    ];
  }, [roadmapItems, scheduleItems, tasks]);

  const notificationItems = useMemo(() => {
    const nextTask = tasks.find((task) => task.state !== "done");
    const nextBlock = scheduleItems.find((block) => block.status !== "Done");
    const nextRoadmap = roadmapItems.find((week) => week.status !== "done");

    return [
      [
        "Next task",
        nextTask
          ? `${nextTask.title} is ${stateLabels[nextTask.state].toLowerCase()} at ${nextTask.time}.`
          : "All tasks are complete."
      ],
      [
        "Schedule reminder",
        nextBlock
          ? `${nextBlock.title} is scheduled for ${nextBlock.time}.`
          : "All schedule blocks are done."
      ],
      [
        "Roadmap reminder",
        nextRoadmap
          ? `${nextRoadmap.week}: ${nextRoadmap.title} is still pending.`
          : "Roadmap weeks are complete."
      ]
    ];
  }, [roadmapItems, scheduleItems, tasks]);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }

    const taskResults: SearchResult[] = tasks.map((task) => ({
      key: `task-${task.id}`,
      title: task.title,
      detail: `Task - ${task.category} - ${task.time}`,
      view: "Tasks",
      taskId: task.id
    }));
    const scheduleResults: SearchResult[] = scheduleItems.map((block) => ({
      key: `schedule-${block.id}`,
      title: block.title,
      detail: `Schedule - ${block.time} - ${block.status}`,
      view: "Calendar"
    }));
    const roadmapResults: SearchResult[] = roadmapItems.map((week) => ({
      key: `roadmap-${week.id}`,
      title: week.title,
      detail: `Roadmap - ${week.week} - ${stateLabels[week.status]}`,
      view: "Roadmap"
    }));

    return [...taskResults, ...scheduleResults, ...roadmapResults].filter((item) =>
      [item.title, item.detail].join(" ").toLowerCase().includes(query)
    );
  }, [roadmapItems, scheduleItems, searchQuery, tasks]);

  const showToast = (title: string, detail: string) => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToast({ id, title, detail });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3000);
  };

  const logTaskHistory = (action: string, taskTitle: string, detail: string) => {
    historyIdRef.current += 1;
    const entry: TaskHistoryEntry = {
      id: historyIdRef.current,
      action,
      taskTitle,
      detail
    };

    setTaskHistory((current) => [entry, ...current].slice(0, 30));
  };

  const handleStartStopwatch = (task?: Task) => {
    if (task) {
      setActiveStopwatchTask(task.title);
      setSelectedTask(task.id);
      logTaskHistory("Stopwatch started", task.title, "Focus timer started for this task.");
    } else if (!activeStopwatchTask) {
      setActiveStopwatchTask("General focus session");
      logTaskHistory(
        "Stopwatch started",
        "General focus session",
        "Focus timer started without a selected task."
      );
    }

    setStopwatchRunning(true);
    setFocusMode(true);
    const stopwatchLabel = task?.title ?? (activeStopwatchTask || "General focus session");
    showToast(
      "Stopwatch started",
      `${stopwatchLabel} is now being timed.`
    );
  };

  const handlePauseStopwatch = () => {
    setStopwatchRunning(false);
    showToast("Stopwatch paused", `${formatDuration(stopwatchSeconds)} recorded so far.`);
  };

  const handleResetStopwatch = () => {
    const previousTask = activeStopwatchTask || "General focus session";
    const previousDuration = formatDuration(stopwatchSeconds);
    setStopwatchRunning(false);
    setStopwatchSeconds(0);
    setActiveStopwatchTask("");
    logTaskHistory("Stopwatch reset", previousTask, `${previousDuration} was cleared.`);
    showToast("Stopwatch reset", "Timer cleared and ready for a new session.");
  };

  const openTaskCreator = (source: string, preset?: Partial<TaskDraft>) => {
    setTaskCreateSource(source);
    setTaskDraft({
      ...defaultTaskDraft,
      time: scheduleUpdated ? "Next free block" : defaultTaskDraft.time,
      ...preset
    });
    setCreatorMode("task");
  };

  const openScheduleCreator = (preset?: Partial<ScheduleDraft>) => {
    setScheduleDraft({
      ...defaultScheduleDraft,
      ...preset
    });
    setCreatorMode("schedule");
  };

  const handleCreateTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = taskDraft.title.trim();
    if (!title) {
      showToast("Task title needed", "Please enter what task you want to add.");
      return;
    }

    taskIdRef.current += 1;
    const nextTask: Task = {
      id: taskIdRef.current,
      title,
      category: taskDraft.category.trim() || "General",
      time: taskDraft.time.trim() || defaultTaskDraft.time,
      priority: taskDraft.priority,
      state: "pending",
      estimate: taskDraft.estimate.trim() || defaultTaskDraft.estimate
    };

    setTasks((current) => [nextTask, ...current]);
    setSelectedTask(nextTask.id);
    setCreatorMode(null);
    logTaskHistory(
      "Task added",
      nextTask.title,
      `${nextTask.category} task scheduled for ${nextTask.time}.`
    );

    if (taskCreateSource === "goal") {
      setActiveView("Roadmap");
      showToast("Goal saved", `${nextTask.title} was added as a roadmap task.`);
      return;
    }

    showToast("Task added", `${nextTask.title} was added to Pending.`);
  };

  const toggleFocusMode = () => {
    const nextValue = !focusMode;
    setFocusMode(nextValue);
    showToast(
      nextValue ? "Focus mode enabled" : "Focus mode paused",
      nextValue
        ? "The interface is ready for a deep work session."
        : "You are back in normal planning mode."
    );
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    showToast("Theme changed", `Switched to ${nextTheme} mode.`);
  };

  const handleReschedule = () => {
    setScheduleUpdated(true);
    setGeneratedPlan(
      "Schedule refreshed: admin work moved later and the next free block is reserved for the highest priority task."
    );
    showToast("Schedule updated", "AI moved lower priority work away from focus time.");
  };

  const handleCreateScheduleBlock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = scheduleDraft.title.trim();
    if (!title) {
      showToast("Block title needed", "Please enter what schedule block to add.");
      return;
    }

    scheduleIdRef.current += 1;
    const nextBlock: ScheduleBlock = {
      id: scheduleIdRef.current,
      time: scheduleDraft.time.trim() || defaultScheduleDraft.time,
      title,
      detail:
        scheduleDraft.detail.trim() ||
        "Added from the daily scheduler.",
      status: "Planned"
    };

    setScheduleItems((current) => [...current, nextBlock]);
    setCreatorMode(null);
    showToast("Schedule block added", `${nextBlock.title} was added to today's schedule.`);
  };

  const handleSaveGoal = () => {
    openTaskCreator("goal", {
      title: plannerGoal.trim(),
      category: "Goal",
      priority: "High",
      estimate: "2h",
      time: scheduleUpdated ? "Next free block" : "04:00 PM"
    });
  };

  const handleStartFocusSession = (task: Task) => {
    setFocusMode(true);
    setActiveTool("Pomodoro");
    handleStartStopwatch(task);
    logTaskHistory("Focus started", task.title, "Pomodoro focus session attached.");
    showToast("Focus session started", `${task.title} is now the active sprint.`);
  };

  const handleChangeTaskState = (taskId: number, state: TaskState) => {
    const task = tasks.find((item) => item.id === taskId);
    setTasks((current) =>
      current.map((item) => (item.id === taskId ? { ...item, state } : item))
    );
    if (task) {
      logTaskHistory(
        state === "done" ? "Task completed" : "Task moved",
        task.title,
        `Status changed to ${stateLabels[state]}.`
      );
    }
    showToast(
      state === "done" ? "Task completed" : "Task moved to pending",
      task
        ? `${task.title} is now ${stateLabels[state].toLowerCase()}.`
        : "Task status was updated."
    );
  };

  const handleCompleteScheduleBlock = (blockId: number) => {
    const block = scheduleItems.find((item) => item.id === blockId);
    setScheduleItems((current) =>
      current.map((item) =>
        item.id === blockId ? { ...item, status: "Done" } : item
      )
    );
    showToast(
      "Schedule block completed",
      block ? `${block.title} is marked done.` : "The schedule block is marked done."
    );
  };

  const handleRemoveScheduleBlock = (blockId: number) => {
    const block = scheduleItems.find((item) => item.id === blockId);

    if (scheduleItems.length <= 1) {
      showToast("Block not removed", "Keep at least one daily schedule block.");
      return;
    }

    setScheduleItems((current) => current.filter((item) => item.id !== blockId));
    showToast(
      "Schedule block removed",
      block ? `${block.title} was removed from today's schedule.` : "The block was removed."
    );
  };

  const handleRemoveTask = (taskId: number) => {
    const task = tasks.find((item) => item.id === taskId);
    const remainingTasks = tasks.filter((item) => item.id !== taskId);

    if (!task || remainingTasks.length === 0) {
      showToast("Task not removed", "Keep at least one task in the workspace.");
      return;
    }

    setTasks(remainingTasks);
    setSelectedTask(remainingTasks[0].id);
    logTaskHistory("Task removed", task.title, "Task was removed from the board.");
    showToast("Task removed", `${task.title} was removed from the board.`);
  };

  const handleResolveConflicts = () => {
    handleReschedule();
    setActiveView("Calendar");
  };

  const handleExportReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      completion,
      productivityScore,
      chartPeriod,
      activeTool,
      focusMode,
      stopwatch: {
        seconds: stopwatchSeconds,
        running: stopwatchRunning,
        activeTask: activeStopwatchTask
      },
      tasks,
      taskHistory,
      scheduleItems,
      roadmapGoal,
      roadmapItems
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json"
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "productivity-report.json";
    link.click();
    window.URL.revokeObjectURL(url);
    showToast("Report exported", "Downloaded productivity-report.json.");
  };

  const handleToolStart = (tool: string, detail: string) => {
    setActiveTool(tool);
    showToast(`${tool} started`, detail);
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = profileDraftName.trim();
    const cleanRole = profileDraftRole.trim();

    if (!cleanName) {
      showToast("Name needed", "Please enter a profile name.");
      return;
    }

    setProfileName(cleanName);
    setProfileRole(cleanRole || "Owner");
    setProfileEditorOpen(false);
    showToast("Profile updated", "Your header profile was updated.");
  };

  const handleGeneratePlan = () => {
    const goal = plannerGoal.trim();
    if (!goal) {
      showToast("Goal needed", "Type a goal before generating a plan.");
      return;
    }

    setIsPlanning(true);
    window.setTimeout(() => {
      const plan = buildPlannerFromGoal(goal);
      const plannedTasks = plan.tasks.map((task) => {
        taskIdRef.current += 1;
        return {
          ...task,
          id: taskIdRef.current
        };
      });
      const plannedSchedule = plan.schedule.map((block) => {
        scheduleIdRef.current += 1;
        return {
          ...block,
          id: scheduleIdRef.current
        };
      });

      setTasks((current) => [...plannedTasks, ...current]);
      setSelectedTask(plannedTasks[0].id);
      setScheduleItems(plannedSchedule);
      setRoadmapGoal(goal);
      setRoadmapItems(plan.roadmap);
      setGeneratedPlan(plan.summary);
      plannedTasks.forEach((task) =>
        logTaskHistory(
          "AI task generated",
          task.title,
          `${task.category} task added from planner goal.`
        )
      );
      setIsPlanning(false);
      showToast(
        "Plan applied",
        "Tasks, daily schedule, roadmap, and recommendations were updated."
      );
    }, 650);
  };

  const handleGenerateRoadmap = () => {
    const goal = roadmapGoal.trim();

    if (!goal) {
      showToast("Roadmap goal needed", "Tell me what roadmap you want to build first.");
      return;
    }

    setRoadmapItems(buildRoadmapFromGoal(goal));
    showToast("Roadmap generated", `A practical roadmap was created for: ${goal}.`);
  };

  const handleCompleteRoadmapWeek = (weekId: number) => {
    const week = roadmapItems.find((item) => item.id === weekId);
    setRoadmapItems((current) =>
      current.map((item) =>
        item.id === weekId ? { ...item, progress: 100, status: "done" } : item
      )
    );
    showToast(
      "Roadmap week completed",
      week ? `${week.week}: ${week.title} is complete.` : "Roadmap week is complete."
    );
  };

  const handlePendingRoadmapWeek = (weekId: number) => {
    const week = roadmapItems.find((item) => item.id === weekId);
    setRoadmapItems((current) =>
      current.map((item) =>
        item.id === weekId ? { ...item, progress: 0, status: "pending" } : item
      )
    );
    showToast(
      "Roadmap week pending",
      week ? `${week.week}: ${week.title} moved to pending.` : "Roadmap week moved to pending."
    );
  };

  const handleRemoveRoadmapWeek = (weekId: number) => {
    const week = roadmapItems.find((item) => item.id === weekId);

    if (roadmapItems.length <= 1) {
      showToast("Week not removed", "Keep at least one roadmap week.");
      return;
    }

    setRoadmapItems((current) => current.filter((item) => item.id !== weekId));
    showToast(
      "Roadmap week removed",
      week ? `${week.week}: ${week.title} was removed.` : "Roadmap week was removed."
    );
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(15,118,110,0.08),_transparent_30%),linear-gradient(180deg,#f7f8fb_0%,#eef7f6_50%,#f7f8fb_100%)] text-ink transition-colors dark:bg-[linear-gradient(180deg,#101214_0%,#15191b_100%)] dark:text-white">
      <div className="grid min-h-screen lg:grid-cols-[220px_1fr]">
        <aside className="fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200 bg-white/92 px-3 py-2 backdrop-blur-xl dark:border-white/10 dark:bg-[#111315]/92 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-t-0 lg:px-3 lg:py-5">
          <div className="hidden items-center gap-3 px-2 lg:flex">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-ink text-white dark:bg-white dark:text-ink">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">AI Productivity</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Workspace
              </p>
            </div>
          </div>
          <p className="mt-7 hidden px-3 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400 dark:text-neutral-500 lg:block">
            Menu
          </p>
          <nav className="mx-auto flex max-w-xl items-center justify-between gap-1 lg:mt-3 lg:h-auto lg:max-w-none lg:flex-col lg:items-stretch lg:justify-start lg:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.label;
              return (
                <button
                  key={item.label}
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => setActiveView(item.label)}
                  className={cn(
                    "grid h-11 w-11 place-items-center rounded-lg transition lg:flex lg:h-auto lg:w-full lg:items-center lg:justify-start lg:gap-3 lg:px-3 lg:py-3",
                    isActive
                      ? "bg-ink text-white shadow-soft dark:bg-white dark:text-ink"
                      : "text-neutral-500 hover:bg-neutral-100 hover:text-ink dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="hidden text-sm font-semibold lg:block">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="pb-24 lg:pb-0">
          <header className="sticky top-0 z-30 border-b border-neutral-200 bg-paper/88 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-[#101214]/88 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase text-teal-700 dark:text-teal-200">
                  {activeView}
                </p>
                <h1 className="mt-1 text-xl font-semibold sm:text-2xl">
                  AI Productivity OS
                </h1>
              </div>

              <label className="relative hidden min-w-[260px] items-center sm:flex">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-neutral-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search tasks, goals, schedules"
                  className="h-10 w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-3 text-sm text-ink shadow-sm transition placeholder:text-neutral-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                />
              </label>

              <button
                onClick={toggleFocusMode}
                aria-pressed={focusMode}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition",
                  focusMode
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200"
                )}
              >
                <Zap className="h-4 w-4" />
                Focus
              </button>

              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="grid h-10 w-10 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200"
              >
                {theme === "light" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>

              <button
                onClick={() => setNotificationsOpen((value) => !value)}
                aria-label="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
              </button>

              <button
                onClick={() => setProfileOpen((value) => !value)}
                aria-expanded={profileOpen}
                aria-label={`Open account menu for ${profileName}`}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-left transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/10"
              >
                <div className="grid h-7 w-7 place-items-center rounded-md bg-teal-600 text-white">
                  <UserRound className="h-4 w-4" />
                </div>
                <div className="hidden pr-1 text-sm md:block">
                  <p className="font-medium leading-tight">{profileName}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {profileRole}
                  </p>
                </div>
              </button>
            </div>
          </header>

          {profileOpen && (
            <motion.aside
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed right-4 top-20 z-50 w-[min(320px,calc(100vw-32px))] rounded-lg border border-neutral-200 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-[#171a1c]"
            >
              <div className="flex items-center gap-3 border-b border-neutral-100 pb-4 dark:border-white/10">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-teal-600 text-white">
                  <UserRound className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{profileName}</p>
                  <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">
                    {accountEmail}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid gap-2">
                {[
                  ["Profile settings", "Update name, goals, and preferences.", UserRound],
                  ["App settings", "Theme, reminders, and focus defaults.", Settings2],
                  ["Account details", accountDetail, ShieldCheck]
                ].map(([label, detail, Icon]) => {
                  const MenuIcon = Icon as typeof UserRound;
                  return (
                    <button
                      key={label as string}
                      onClick={() => {
                        setProfileOpen(false);
                        if (label === "Profile settings") {
                          setProfileDraftName(profileName);
                          setProfileDraftRole(profileRole);
                          setProfileEditorOpen(true);
                          return;
                        }
                        if (label === "App settings") {
                          showToast(
                            "App settings",
                            `Theme is ${theme}; focus tool is ${activeTool}. Use header controls to change them.`
                          );
                          return;
                        }
                        showToast(label as string, detail as string);
                      }}
                      className="flex items-center gap-3 rounded-lg p-3 text-left transition hover:bg-neutral-50 dark:hover:bg-white/10"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-white/10 dark:text-neutral-200">
                        <MenuIcon className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">
                          {label as string}
                        </span>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                          {detail as string}
                        </span>
                      </span>
                    </button>
                  );
                })}
                <form action={signOutCurrentUser} className="mt-1">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-left text-rose-700 transition hover:bg-rose-100 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/70 dark:bg-white/10">
                      <LogOut className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Logout</span>
                      <span className="text-xs">End the current session</span>
                    </span>
                  </button>
                </form>
              </div>
            </motion.aside>
          )}

          {notificationsOpen && (
            <motion.aside
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed right-4 top-20 z-50 w-[min(360px,calc(100vw-32px))] rounded-lg border border-neutral-200 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-[#171a1c]"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-semibold">Notifications</h2>
                <button
                  onClick={() => setNotificationsOpen(false)}
                  className="rounded-md px-2 py-1 text-sm font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/10"
                >
                  Close
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {notificationItems.map(([title, detail]) => (
                  <button
                    key={title}
                    onClick={() => showToast(title, detail)}
                    className="w-full rounded-lg bg-neutral-50 p-3 text-left text-sm hover:bg-neutral-100 dark:bg-white/[0.04] dark:hover:bg-white/10"
                  >
                    <span className="block font-semibold">{title}</span>
                    <span className="mt-1 block text-neutral-500 dark:text-neutral-400">
                      {detail}
                    </span>
                  </button>
                ))}
              </div>
            </motion.aside>
          )}

          {searchQuery.trim() && (
            <motion.section
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed left-4 right-4 top-20 z-40 mx-auto max-w-xl rounded-lg border border-neutral-200 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-[#171a1c] sm:left-auto sm:right-24"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">
                  {searchResults.length} result{searchResults.length === 1 ? "" : "s"}
                </p>
                <button
                  onClick={() => setSearchQuery("")}
                  className="rounded-md px-2 py-1 text-sm font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/10"
                >
                  Clear
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {searchResults.length ? (
                  searchResults.map((result) => (
                    <button
                      key={result.key}
                      onClick={() => {
                        if (result.taskId) {
                          setSelectedTask(result.taskId);
                        }
                        setActiveView(result.view);
                        setSearchQuery("");
                        showToast("Search result opened", `${result.title} is open.`);
                      }}
                      className="flex w-full items-center justify-between rounded-lg bg-neutral-50 p-3 text-left text-sm hover:bg-neutral-100 dark:bg-white/[0.04] dark:hover:bg-white/10"
                    >
                      <span>
                        <span className="block font-semibold">{result.title}</span>
                        <span className="mt-1 block text-neutral-500 dark:text-neutral-400">
                          {result.detail}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-neutral-400" />
                    </button>
                  ))
                ) : (
                  <p className="rounded-lg bg-neutral-50 p-3 text-sm text-neutral-500 dark:bg-white/[0.04] dark:text-neutral-400">
                    No task matches that search yet.
                  </p>
                )}
              </div>
            </motion.section>
          )}

          <div className="mx-auto max-w-[1480px] px-4 py-5 sm:px-6 lg:px-8">
            {activeView === "Dashboard" ? (
              <>
            <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
              <section className="space-y-5">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-soft dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-400/10 dark:text-teal-200">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified session
                        </span>
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-400/10 dark:text-blue-200">
                          Smart schedule active
                        </span>
                      </div>

                      <h2 className="mt-5 max-w-2xl text-2xl font-semibold sm:text-3xl">
                        Turn big goals into today&apos;s execution plan.
                      </h2>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                        Type a goal once. The planner converts it into tasks,
                        time blocks, milestones, and practical recommendations
                        so your day starts with fewer decisions.
                      </p>

                      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
                        <textarea
                          value={plannerGoal}
                          onChange={(event) => setPlannerGoal(event.target.value)}
                          rows={3}
                          className="min-h-[104px] resize-none rounded-lg border border-neutral-200 bg-paper p-4 text-sm leading-6 text-ink transition placeholder:text-neutral-400 dark:border-white/10 dark:bg-black/20 dark:text-white"
                          placeholder="Example: Prepare for placements in 60 days while learning AI"
                        />
                        <div className="flex flex-row gap-2 sm:w-40 sm:flex-col">
                          <button
                            onClick={handleGeneratePlan}
                            disabled={isPlanning}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-ink dark:hover:bg-neutral-100"
                          >
                            {isPlanning ? (
                              <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                              <Sparkles className="h-4 w-4" />
                            )}
                            Generate
                          </button>
                          <button
                            onClick={() => openTaskCreator("dashboard planner")}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200"
                          >
                            <Plus className="h-4 w-4" />
                            Task
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 rounded-lg border border-teal-100 bg-teal-50 p-4 text-sm leading-6 text-teal-900 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-100">
                        <div className="flex items-start gap-3">
                          <Brain className="mt-0.5 h-5 w-5 shrink-0" />
                          <p>{generatedPlan}</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-neutral-200 bg-neutral-50 p-5 dark:border-white/10 dark:bg-black/15 lg:border-l lg:border-t-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">Today&apos;s score</p>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Updated from task execution
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            showToast(
                              "Score details",
                              `Score combines ${completion}% task completion, ${scheduleCompletion}% schedule completion, and ${roadmapCompletion}% roadmap progress.`
                            )
                          }
                          className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-500 dark:border-white/10 dark:bg-white/[0.04]"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-6 grid gap-4 sm:grid-cols-[150px_1fr] lg:grid-cols-1 2xl:grid-cols-[150px_1fr]">
                        <div
                          className="mx-auto grid h-36 w-36 place-items-center rounded-full p-3"
                          style={{
                            background: `conic-gradient(#0f766e 0 ${productivityScore}%, #d9e4e2 ${productivityScore}% 100%)`
                          }}
                        >
                          <div className="grid h-full w-full place-items-center rounded-full bg-white dark:bg-[#111315]">
                            <div className="text-center">
                              <p className="text-3xl font-semibold">{productivityScore}</p>
                              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                score
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="rounded-lg border border-neutral-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-neutral-500 dark:text-neutral-400">
                                Completion
                              </span>
                              <span className="font-semibold">{completion}%</span>
                            </div>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-white/10">
                              <div
                                className="h-full rounded-full bg-teal-600"
                                style={{ width: `${completion}%` }}
                              />
                            </div>
                          </div>

                          <div className="rounded-lg border border-neutral-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-neutral-500 dark:text-neutral-400">
                                Burnout risk
                              </span>
                              <span className="font-semibold text-yellow-700 dark:text-yellow-200">
                                Low
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
                              {scheduleCompletion >= 60
                                ? "Daily schedule has healthy execution momentum."
                                : "Complete or remove stale blocks to improve schedule quality."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {metricCards.map((metric, index) => {
                    const Icon = metric.icon;
                    return (
                      <motion.article
                        key={metric.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: index * 0.04 }}
                        className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">
                              {metric.label}
                            </p>
                            <p className="mt-2 text-3xl font-semibold">
                              {metric.value}
                              <span className="ml-1 text-sm font-medium text-neutral-500 dark:text-neutral-400">
                                {metric.suffix}
                              </span>
                            </p>
                          </div>
                          <div
                            className={cn(
                              "grid h-10 w-10 place-items-center rounded-lg",
                              toneStyle[metric.tone]
                            )}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                        </div>
                        <p className="mt-4 text-xs font-medium text-teal-700 dark:text-teal-200">
                          {metric.delta}
                        </p>
                      </motion.article>
                    );
                  })}
                </div>

                <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
                  <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold">Focus rhythm</h2>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                          {focusRhythmDescription[chartPeriod]}
                        </p>
                      </div>
                      <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-1 dark:border-white/10 dark:bg-white/[0.04]">
                        {(["Day", "Week", "Month"] as ChartPeriod[]).map((period) => (
                          <button
                            key={period}
                            onClick={() => {
                              setChartPeriod(period);
                              showToast("Chart updated", `Focus rhythm is now showing ${period.toLowerCase()} mode.`);
                            }}
                            className={cn(
                              "rounded-md px-3 py-1.5 text-sm font-medium transition",
                              period === chartPeriod
                                ? "bg-white text-ink shadow-sm dark:bg-white dark:text-ink"
                                : "text-neutral-500 dark:text-neutral-400"
                            )}
                          >
                            {period}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 h-[290px]">
                      {chartsReady ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={selectedFocusData} margin={{ left: -16, right: 8 }}>
                            <defs>
                              <linearGradient
                                id="actualFocus"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop offset="5%" stopColor="#0f766e" stopOpacity={0.34} />
                                <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="day" tickLine={false} axisLine={false} />
                            <YAxis tickLine={false} axisLine={false} width={38} />
                            <Tooltip
                              contentStyle={{
                                borderRadius: 8,
                                border: "1px solid #e5e7eb",
                                boxShadow: "0 14px 36px rgba(17, 19, 21, 0.12)"
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="planned"
                              stroke="#2563eb"
                              strokeWidth={2}
                              fill="transparent"
                            />
                            <Area
                              type="monotone"
                              dataKey="actual"
                              stroke="#0f766e"
                              strokeWidth={3}
                              fill="url(#actualFocus)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      ) : (
                        <ChartPlaceholder label="Preparing focus chart" />
                      )}
                    </div>
                  </section>

                  <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-semibold">Time by category</h2>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                          Where effort is going
                        </p>
                      </div>
                      <Activity className="h-5 w-5 text-teal-600 dark:text-teal-200" />
                    </div>

                    <div className="mt-4 h-[210px]">
                      {chartsReady ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={54}
                              outerRadius={82}
                              paddingAngle={4}
                            >
                              {categoryData.map((entry) => (
                                <Cell key={entry.name} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <ChartPlaceholder label="Preparing category chart" />
                      )}
                    </div>

                    <div className="grid gap-2">
                      {categoryData.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between gap-3 rounded-lg bg-neutral-50 px-3 py-2 text-sm dark:bg-white/[0.04]"
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.name}
                          </span>
                          <span className="font-semibold">{item.value}%</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
                  <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold">Today&apos;s schedule</h2>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                          AI generated time blocks
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => openScheduleCreator()}
                          className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white"
                        >
                          <Plus className="h-4 w-4" />
                          Add block
                        </button>
                        <button
                          onClick={handleReschedule}
                          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 dark:border-white/10 dark:text-neutral-200"
                        >
                          Reschedule
                          <RefreshCw className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3">
                      {scheduleItems.map((block) => (
                        <div
                          key={block.id}
                          className="grid items-start gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-[58px_1fr_auto]"
                        >
                          <span className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
                            {block.time}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium">{block.title}</p>
                            <p className="mt-1 text-sm leading-5 text-neutral-500 dark:text-neutral-400">
                              {block.detail}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-1 text-xs font-semibold",
                                block.status === "Live"
                                  ? "bg-teal-600 text-white"
                                  : "bg-white text-neutral-600 ring-1 ring-neutral-200 dark:bg-black/20 dark:text-neutral-300 dark:ring-white/10"
                              )}
                            >
                              {block.status}
                            </span>
                            <button
                              onClick={() => handleCompleteScheduleBlock(block.id)}
                              disabled={block.status === "Done"}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Complete
                            </button>
                            <button
                              onClick={() => handleRemoveScheduleBlock(block.id)}
                              disabled={scheduleItems.length <= 1}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold">Task board</h2>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                          Lightweight workflow with priorities
                        </p>
                      </div>
                      <button
                        onClick={() => openTaskCreator("dashboard board")}
                        className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
                      >
                        <Plus className="h-4 w-4" />
                        Add task
                      </button>
                    </div>

                    <div className="mt-5 grid gap-3 md:grid-cols-3">
                      {(["pending", "progress", "done"] as TaskState[]).map((state) => (
                        <div key={state} className="rounded-lg bg-neutral-50 p-3 dark:bg-black/15">
                          <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-semibold">{stateLabels[state]}</h3>
                            <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-neutral-500 dark:bg-white/10 dark:text-neutral-300">
                              {tasks.filter((task) => task.state === state).length}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {tasks
                              .filter((task) => task.state === state)
                              .map((task) => (
                                <button
                                  key={task.id}
                                  onClick={() => setSelectedTask(task.id)}
                                  className={cn(
                                    "w-full rounded-lg border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm",
                                    stateStyle[state],
                                    selectedTask === task.id &&
                                      "ring-2 ring-teal-500 ring-offset-2 ring-offset-white dark:ring-offset-[#111315]"
                                  )}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-semibold leading-5">
                                      {task.title}
                                    </p>
                                    <span
                                      className={cn(
                                        "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1",
                                        priorityStyle[task.priority]
                                      )}
                                    >
                                      {task.priority}
                                    </span>
                                  </div>
                                  <div className="mt-3 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                                    <span>{task.category}</span>
                                    <span className="inline-flex items-center gap-1">
                                      <Clock3 className="h-3.5 w-3.5" />
                                      {task.estimate}
                                    </span>
                                  </div>
                                </button>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </section>

              <aside className="space-y-5">
                <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">AI recommendations</h2>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Next best decisions
                      </p>
                    </div>
                    <Sparkles className="h-5 w-5 text-teal-600 dark:text-teal-200" />
                  </div>

                  <div className="mt-4 space-y-3">
                    {dynamicRecommendations.map((item, index) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-black/15"
                      >
                        <p className="text-sm leading-6 text-neutral-700 dark:text-neutral-200">
                          {item}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </section>

                <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">Task history</h2>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Recent task activity
                      </p>
                    </div>
                    <Clock3 className="h-5 w-5 text-neutral-500" />
                  </div>

                  <div className="mt-4 space-y-2">
                    {taskHistory.slice(0, 4).length ? (
                      taskHistory.slice(0, 4).map((entry) => (
                        <article
                          key={entry.id}
                          className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-black/15"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold">{entry.action}</p>
                            <span className="text-xs text-neutral-400">#{entry.id}</span>
                          </div>
                          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                            {entry.taskTitle}
                          </p>
                        </article>
                      ))
                    ) : (
                      <p className="rounded-lg bg-neutral-50 p-3 text-sm text-neutral-500 dark:bg-black/15 dark:text-neutral-400">
                        Add, complete, focus, or remove a task to start history.
                      </p>
                    )}
                  </div>
                </section>

                <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">Weekly roadmap</h2>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Generated learning path
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveView("Roadmap");
                        showToast("Roadmap opened", "Weekly roadmap view is now active.");
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200 text-neutral-600 dark:border-white/10 dark:text-neutral-300"
                    >
                      <Route className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    {roadmapItems.map((week) => (
                      <article
                        key={week.id}
                        className="rounded-lg border border-neutral-200 p-3 dark:border-white/10"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase text-teal-700 dark:text-teal-200">
                              {week.week}
                            </p>
                            <h3 className="mt-1 font-semibold">{week.title}</h3>
                          </div>
                          <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                            {week.progress}%
                          </span>
                        </div>

                        <ul className="mt-3 space-y-2">
                          {week.items.map((item) => (
                            <li
                              key={item}
                              className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300"
                            >
                              <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-200" />
                              {item}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-white/10">
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{ width: `${week.progress}%` }}
                          />
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">Monthly tracker</h2>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Habit consistency heatmap
                      </p>
                    </div>
                    <Target className="h-5 w-5 text-rose-600 dark:text-rose-200" />
                  </div>

                  <div className="mt-4 grid grid-cols-7 gap-1.5">
                    {habitHeat.map((level, index) => (
                      <span
                        key={`${level}-${index}`}
                        aria-label={`Day ${index + 1}, activity level ${level}`}
                        className={cn(
                          "aspect-square rounded-[5px]",
                          level === 1 && "bg-neutral-100 dark:bg-white/10",
                          level === 2 && "bg-teal-100 dark:bg-teal-900/40",
                          level === 3 && "bg-teal-300 dark:bg-teal-700",
                          level === 4 && "bg-teal-500",
                          level === 5 && "bg-teal-700"
                        )}
                      />
                    ))}
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                    {[
                      ["Best day", "Friday"],
                      ["Mood avg", "8.1"],
                      ["Streak", "12d"]
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg bg-neutral-50 px-2 py-3 dark:bg-black/15"
                      >
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                          {label}
                        </p>
                        <p className="mt-1 font-semibold">{value}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">Activity tools</h2>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Built for execution
                      </p>
                    </div>
                    <Settings2 className="h-5 w-5 text-neutral-500" />
                  </div>

                  <div className="mt-4 grid gap-2">
                    {[
                      ["Pomodoro", "25 min sprint", TimerReset],
                      ["Stopwatch", formatDuration(stopwatchSeconds), Clock3],
                      ["Journal", "Evening reflection", ListChecks],
                      ["Meditation", "5 min reset", Activity]
                    ].map(([label, detail, Icon]) => {
                      const ToolIcon = Icon as typeof TimerReset;
                      return (
                        <button
                          key={label as string}
                          onClick={() => {
                            if (label === "Stopwatch") {
                              handleStartStopwatch();
                              handleToolStart("Stopwatch", "Stopwatch is running for focus time.");
                              return;
                            }

                            handleToolStart(label as string, `${detail as string} is active now.`);
                          }}
                          className={cn(
                            "flex items-center justify-between rounded-lg border p-3 text-left transition hover:bg-white dark:hover:bg-white/[0.04]",
                            activeTool === (label as string)
                              ? "border-teal-300 bg-teal-50 dark:border-teal-400/30 dark:bg-teal-400/10"
                              : "border-neutral-200 bg-neutral-50 dark:border-white/10 dark:bg-black/15"
                          )}
                        >
                          <span className="flex items-center gap-3">
                            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-teal-700 dark:bg-white/10 dark:text-teal-200">
                              <ToolIcon className="h-4 w-4" />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold">
                                {label as string}
                              </span>
                              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                {detail as string}
                              </span>
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 text-neutral-400" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-white/10 dark:bg-black/15">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">Stopwatch</p>
                        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                          {activeStopwatchTask || "General focus session"}
                        </p>
                      </div>
                      <p className="font-mono text-xl font-semibold">
                        {formatDuration(stopwatchSeconds)}
                      </p>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleStartStopwatch()}
                        className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white"
                      >
                        Start
                      </button>
                      <button
                        onClick={handlePauseStopwatch}
                        disabled={!stopwatchRunning}
                        className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:text-neutral-200"
                      >
                        Pause
                      </button>
                      <button
                        onClick={handleResetStopwatch}
                        className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 dark:border-white/10 dark:text-neutral-200"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </section>
              </aside>
            </div>

            <section className="mt-5 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Weekly completion</h2>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    Task throughput across the current sprint
                  </p>
                </div>
                <button
                  onClick={handleExportReport}
                  className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 dark:border-white/10 dark:text-neutral-200"
                >
                  Export report
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 h-[220px]">
                {chartsReady ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={focusData} margin={{ left: -16, right: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} width={38} />
                      <Tooltip
                        cursor={{ fill: "rgba(15, 118, 110, 0.08)" }}
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid #e5e7eb"
                        }}
                      />
                      <Bar dataKey="actual" fill="#0f766e" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="planned" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <ChartPlaceholder label="Preparing completion chart" />
                )}
              </div>
            </section>
              </>
            ) : (
              <WorkspaceView
                activeView={activeView}
                chartsReady={chartsReady}
                tasks={tasks}
                scheduleItems={scheduleItems}
                roadmapItems={roadmapItems}
                roadmapGoal={roadmapGoal}
                setRoadmapGoal={setRoadmapGoal}
                taskHistory={taskHistory}
                stopwatchSeconds={stopwatchSeconds}
                stopwatchRunning={stopwatchRunning}
                activeStopwatchTask={activeStopwatchTask}
                plannerGoal={plannerGoal}
                setPlannerGoal={setPlannerGoal}
                generatedPlan={generatedPlan}
                isPlanning={isPlanning}
                handleGeneratePlan={handleGeneratePlan}
                selectedTask={selectedTask}
                setSelectedTask={setSelectedTask}
                onAddTask={openTaskCreator}
                onSaveGoal={handleSaveGoal}
                onStartFocusSession={handleStartFocusSession}
                onResolveConflicts={handleResolveConflicts}
                onChangeTaskState={handleChangeTaskState}
                onRemoveTask={handleRemoveTask}
                onAddScheduleBlock={() => openScheduleCreator()}
                onCompleteScheduleBlock={handleCompleteScheduleBlock}
                onRemoveScheduleBlock={handleRemoveScheduleBlock}
                onGenerateRoadmap={handleGenerateRoadmap}
                onCompleteRoadmapWeek={handleCompleteRoadmapWeek}
                onPendingRoadmapWeek={handlePendingRoadmapWeek}
                onRemoveRoadmapWeek={handleRemoveRoadmapWeek}
                onStartStopwatch={handleStartStopwatch}
                onPauseStopwatch={handlePauseStopwatch}
                onResetStopwatch={handleResetStopwatch}
              />
            )}
          </div>
        </section>
      </div>

      {profileEditorOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[60] grid place-items-center bg-ink/35 px-4 py-6 backdrop-blur-sm dark:bg-black/50"
        >
          <motion.form
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onSubmit={handleSaveProfile}
            className="w-full max-w-md rounded-lg border border-neutral-200 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#171a1c]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-teal-700 dark:text-teal-200">
                  Profile
                </p>
                <h2 className="mt-1 text-xl font-semibold">Edit profile</h2>
              </div>
              <button
                type="button"
                onClick={() => setProfileEditorOpen(false)}
                className="rounded-lg border border-neutral-200 px-3 py-2 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/10"
              >
                Cancel
              </button>
            </div>

            <div className="mt-5 grid gap-4">
              <label className="grid gap-2">
                <span className="text-sm font-semibold">Name</span>
                <input
                  value={profileDraftName}
                  onChange={(event) => setProfileDraftName(event.target.value)}
                  className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                  autoFocus
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold">Role</span>
                <input
                  value={profileDraftRole}
                  onChange={(event) => setProfileDraftRole(event.target.value)}
                  className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-neutral-100 pt-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => setProfileEditorOpen(false)}
                className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                Save profile
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}

      {creatorMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[60] grid place-items-center bg-ink/35 px-4 py-6 backdrop-blur-sm dark:bg-black/50"
        >
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border border-neutral-200 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-[#171a1c]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="creator-title"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-teal-700 dark:text-teal-200">
                  {creatorMode === "task" ? "Task details" : "Schedule details"}
                </p>
                <h2 id="creator-title" className="mt-1 text-xl font-semibold">
                  {creatorMode === "task" ? "Add a task" : "Add a daily schedule block"}
                </h2>
              </div>
              <button
                onClick={() => setCreatorMode(null)}
                className="rounded-lg border border-neutral-200 px-3 py-2 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/10"
              >
                Cancel
              </button>
            </div>

            {creatorMode === "task" ? (
              <form onSubmit={handleCreateTask} className="mt-5 grid gap-4">
                <label className="grid gap-2">
                  <span className="text-sm font-semibold">Task title</span>
                  <input
                    value={taskDraft.title}
                    onChange={(event) =>
                      setTaskDraft((current) => ({
                        ...current,
                        title: event.target.value
                      }))
                    }
                    placeholder="Example: Practice DSA arrays"
                    className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                    autoFocus
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-sm font-semibold">Category</span>
                    <input
                      value={taskDraft.category}
                      onChange={(event) =>
                        setTaskDraft((current) => ({
                          ...current,
                          category: event.target.value
                        }))
                      }
                      className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                    />
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-semibold">Start time</span>
                    <input
                      value={taskDraft.time}
                      onChange={(event) =>
                        setTaskDraft((current) => ({
                          ...current,
                          time: event.target.value
                        }))
                      }
                      placeholder="04:00 PM"
                      className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                    />
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-semibold">Priority</span>
                    <select
                      value={taskDraft.priority}
                      onChange={(event) =>
                        setTaskDraft((current) => ({
                          ...current,
                          priority: event.target.value as Task["priority"]
                        }))
                      }
                      className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                    >
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-semibold">Estimate</span>
                    <input
                      value={taskDraft.estimate}
                      onChange={(event) =>
                        setTaskDraft((current) => ({
                          ...current,
                          estimate: event.target.value
                        }))
                      }
                      placeholder="45m"
                      className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setCreatorMode(null)}
                    className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                  >
                    <Plus className="h-4 w-4" />
                    Create task
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCreateScheduleBlock} className="mt-5 grid gap-4">
                <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                  <label className="grid gap-2">
                    <span className="text-sm font-semibold">Block title</span>
                    <input
                      value={scheduleDraft.title}
                      onChange={(event) =>
                        setScheduleDraft((current) => ({
                          ...current,
                          title: event.target.value
                        }))
                      }
                      placeholder="Example: Data science revision"
                      className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                      autoFocus
                    />
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-semibold">Time</span>
                    <input
                      value={scheduleDraft.time}
                      onChange={(event) =>
                        setScheduleDraft((current) => ({
                          ...current,
                          time: event.target.value
                        }))
                      }
                      placeholder="20:00"
                      className="h-11 rounded-lg border border-neutral-200 bg-paper px-3 text-sm text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                    />
                  </label>
                </div>
                <label className="grid gap-2">
                  <span className="text-sm font-semibold">Details</span>
                  <textarea
                    value={scheduleDraft.detail}
                    onChange={(event) =>
                      setScheduleDraft((current) => ({
                        ...current,
                        detail: event.target.value
                      }))
                    }
                    rows={4}
                    placeholder="What should happen during this block?"
                    className="resize-none rounded-lg border border-neutral-200 bg-paper p-3 text-sm leading-6 text-ink dark:border-white/10 dark:bg-black/20 dark:text-white"
                  />
                </label>

                <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setCreatorMode(null)}
                    className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/10"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                  >
                    <Plus className="h-4 w-4" />
                    Create block
                  </button>
                </div>
              </form>
            )}
          </motion.section>
        </motion.div>
      )}

      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          className="fixed bottom-24 left-4 right-4 z-50 rounded-lg border border-neutral-200 bg-white p-4 shadow-soft dark:border-white/10 dark:bg-[#171a1c] sm:bottom-5 sm:left-auto sm:w-[380px]"
          role="status"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-200">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{toast.title}</p>
              <p className="mt-1 text-sm leading-5 text-neutral-500 dark:text-neutral-400">
                {toast.detail}
              </p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="rounded-md px-2 py-1 text-sm font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/10"
            >
              Close
            </button>
          </div>
        </motion.div>
      )}
    </main>
  );
}
