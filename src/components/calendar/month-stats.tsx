import { formatDuration } from "@/lib/format";
import type { MonthStatsData } from "./types";
import { GraduationCap, CheckCircle2, Dumbbell } from "lucide-react";

interface MonthStatsProps {
  stats: MonthStatsData;
}

export function MonthStats({ stats }: MonthStatsProps) {
  const items = [
    {
      label: "Exámenes / Entregas",
      shortLabel: "Exámenes",
      value: String(stats.exams + stats.assignments),
      icon: GraduationCap,
      tint: "bg-red-500/10 text-red-600 dark:text-red-400",
    },
    {
      label: "Tareas del mes",
      shortLabel: "Tareas",
      value: String(stats.tasks),
      icon: CheckCircle2,
      tint: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Entrenamientos",
      shortLabel: "Deporte",
      value: stats.workoutMinutes > 0 ? formatDuration(stats.workoutMinutes) : "—",
      title: `${stats.workouts} entrenamiento(s) este mes`,
      icon: Dumbbell,
      tint: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
  ];

  return (
    <div className="order-1 grid grid-cols-3 gap-1.5 sm:gap-2.5">
      {items.map(({ label, shortLabel, value, title, icon: Icon, tint }) => (
        <div
          key={label}
          title={title}
          className="flex min-w-0 items-center gap-1.5 rounded-xl border bg-card px-2 py-1.5 sm:gap-2.5 sm:px-3 sm:py-2"
        >
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md sm:h-7 sm:w-7 ${tint}`}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[10px] leading-tight text-muted-foreground sm:text-xs">
              <span className="sm:hidden">{shortLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </p>
            <p className="truncate text-xs font-semibold leading-tight sm:text-sm">
              {value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
