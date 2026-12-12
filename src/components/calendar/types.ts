import type { Task, Workout } from "@/lib/types";

export type FilterType = "all" | "academic" | "tasks" | "sport";

export const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export interface DayCell {
  dayNumber: number;
  key: string;
  isCurrentMonth: boolean;
}

export interface DayEvents {
  exams: Task[];
  assignments: Task[];
  tasks: Task[];
  studySessions: Task[];
  workouts: Workout[];
}

export const EMPTY_DAY_EVENTS: DayEvents = {
  exams: [],
  assignments: [],
  tasks: [],
  studySessions: [],
  workouts: [],
};

export interface MonthStatsData {
  exams: number;
  assignments: number;
  tasks: number;
  workouts: number;
  workoutMinutes: number;
  totalEvents: number;
}

export function getAllDayTasks(ev: DayEvents): Task[] {
  return [
    ...ev.exams,
    ...ev.assignments,
    ...ev.tasks,
    ...ev.studySessions,
  ];
}

export function buildEventsByDate(
  tasks: Task[],
  workouts: Workout[],
): Map<string, DayEvents> {
  const map = new Map<string, DayEvents>();

  const getEntry = (date: string): DayEvents => {
    let entry = map.get(date);
    if (!entry) {
      entry = {
        exams: [],
        assignments: [],
        tasks: [],
        studySessions: [],
        workouts: [],
      };
      map.set(date, entry);
    }
    return entry;
  };

  for (const t of tasks) {
    if (!t.due_date) continue;
    const entry = getEntry(t.due_date);
    if (t.type === "exam") entry.exams.push(t);
    else if (t.type === "assignment") entry.assignments.push(t);
    else if (t.type === "study_session") entry.studySessions.push(t);
    else entry.tasks.push(t);
  }

  for (const w of workouts) {
    getEntry(w.date).workouts.push(w);
  }

  return map;
}

export function getEventsForDate(
  tasks: Task[],
  workouts: Workout[],
  dateKey: string,
): DayEvents {
  const entry: DayEvents = {
    exams: [],
    assignments: [],
    tasks: [],
    studySessions: [],
    workouts: [],
  };

  for (const t of tasks) {
    if (t.due_date !== dateKey) continue;
    if (t.type === "exam") entry.exams.push(t);
    else if (t.type === "assignment") entry.assignments.push(t);
    else if (t.type === "study_session") entry.studySessions.push(t);
    else entry.tasks.push(t);
  }

  for (const w of workouts) {
    if (w.date === dateKey) entry.workouts.push(w);
  }

  return entry;
}

export function toDateKey(year: number, monthZero: number, day: number): string {
  const d = new Date(year, monthZero, day);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dayStr = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dayStr}`;
}

export function buildCalendarMatrix(year: number, month: number): DayCell[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  const startDayOfWeek = (firstDay.getDay() + 6) % 7; // 0 = Lunes, 6 = Domingo
  const totalDays = lastDay.getDate();

  const days: DayCell[] = [];

  // Días previos para rellenar la primera semana
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthLastDay - i;
    const key = toDateKey(year, month - 1, d);
    days.push({ dayNumber: d, key, isCurrentMonth: false });
  }

  // Días del mes actual
  for (let d = 1; d <= totalDays; d++) {
    const key = toDateKey(year, month, d);
    days.push({ dayNumber: d, key, isCurrentMonth: true });
  }

  // Días siguientes para completar la última semana
  const remaining = (7 - (days.length % 7)) % 7;
  for (let d = 1; d <= remaining; d++) {
    const key = toDateKey(year, month + 1, d);
    days.push({ dayNumber: d, key, isCurrentMonth: false });
  }

  return days;
}
