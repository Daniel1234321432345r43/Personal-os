"use client";

import { useMemo, useState } from "react";
import { useData } from "@/components/providers/data-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { todayKey } from "@/lib/format";
import { useStudyLog } from "@/lib/study-log";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type DayCell,
  type DayEvents,
  type FilterType,
  EMPTY_DAY_EVENTS,
  MONTH_NAMES,
  buildCalendarMatrix,
  buildEventsByDate,
  toDateKey,
} from "./types";
import { MonthStats } from "./month-stats";
import { CalendarFilters } from "./calendar-filters";
import { MonthGrid } from "./month-grid";
import { WeekView } from "./week-view";
import { AgendaView } from "./agenda-view";
import { DayDetailPanel } from "./day-detail-panel";

function LoadingState() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <Skeleton className="h-8 w-40" />
      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
      <Skeleton className="h-[460px]" />
    </div>
  );
}

export function CalendarClient() {
  const { data, hydrated, actions } = useData();
  const today = todayKey();
  const study = useStudyLog();

  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [filter, setFilter] = useState<FilterType>("all");
  // En móvil, la vista por defecto es semanal (más legible en pantalla
  // pequeña); se puede alternar a mensual con el toggle de arriba.
  const [viewMode, setViewMode] = useState<"month" | "week" | "list">(() => {
    if (typeof window === "undefined") return "month";
    return window.matchMedia("(max-width: 767px)").matches ? "week" : "month";
  });

  const subjectById = useMemo(
    () => new Map(data.subjects.map((s) => [s.id, s])),
    [data.subjects],
  );

  const eventsByDate = useMemo(
    () => buildEventsByDate(data.tasks, data.workouts),
    [data.tasks, data.workouts],
  );

  const matrix = useMemo(
    () => buildCalendarMatrix(currentDate.year, currentDate.month),
    [currentDate.year, currentDate.month],
  );

  // Vista semanal: 7 días de la semana en curso (lunes a domingo)
  const weekStart = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    return toDateKey(monday.getFullYear(), monday.getMonth(), monday.getDate());
  }, []);

  const weekDays = useMemo(() => {
    const [y, m, d] = weekStart.split("-").map(Number);
    const start = new Date(y, m - 1, d);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
      return { key, dayNumber: date.getDate() };
    });
  }, [weekStart]);

  const monthStats = useMemo(() => {
    const prefix = `${currentDate.year}-${String(currentDate.month + 1).padStart(2, "0")}`;
    let exams = 0;
    let assignments = 0;
    let tasks = 0;
    let workouts = 0;
    let workoutMinutes = 0;

    for (const t of data.tasks) {
      if (t.due_date?.startsWith(prefix)) {
        if (t.type === "exam") exams++;
        else if (t.type === "assignment") assignments++;
        else tasks++;
      }
    }

    for (const w of data.workouts) {
      if (w.date.startsWith(prefix)) {
        workouts++;
        workoutMinutes += w.duration_minutes;
      }
    }

    return {
      exams,
      assignments,
      tasks,
      workouts,
      workoutMinutes,
      totalEvents: exams + assignments + tasks + workouts,
    };
  }, [data.tasks, data.workouts, currentDate.year, currentDate.month]);

  if (!hydrated) return <LoadingState />;

  function handlePrevMonth() {
    setCurrentDate((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 },
    );
  }

  function handleNextMonth() {
    setCurrentDate((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 },
    );
  }

  function handleGoToday() {
    const now = new Date();
    setCurrentDate({ year: now.getFullYear(), month: now.getMonth() });
    setSelectedDate(todayKey());
  }

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? EMPTY_DAY_EVENTS;

  const agendaDays = matrix
    .filter((cell) => cell.isCurrentMonth)
    .map((cell) => {
      const ev = eventsByDate.get(cell.key);
      if (!ev) return null;

      const hasAcademic =
        ev.exams.length > 0 || ev.assignments.length > 0 || ev.studySessions.length > 0;
      const hasTasks = ev.tasks.length > 0 || ev.studySessions.length > 0;
      const hasSport = ev.workouts.length > 0;

      if (filter === "academic" && !hasAcademic) return null;
      if (filter === "tasks" && !hasTasks) return null;
      if (filter === "sport" && !hasSport) return null;
      if (filter === "all" && !hasAcademic && !hasTasks && !hasSport) return null;

      return { cell, events: ev };
    })
    .filter(Boolean) as { cell: DayCell; events: DayEvents }[];

  return (
    <div className="flex flex-col gap-3 p-4 md:gap-4 md:p-6">
      {/* Cabecera */}
      <header className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Calendario
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Entregas, exámenes, tareas y entrenamientos en un solo lugar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Selector de vista */}
          <div className="flex rounded-lg border bg-muted/40 p-0.5">
            {(
              [
                ["month", "Mes"],
                ["week", "Semana"],
                ["list", "Agenda"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  viewMode === mode
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs md:h-7"
            onClick={handleGoToday}
          >
            Hoy
          </Button>

          <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handlePrevMonth}
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Mes anterior</span>
            </Button>
            <span className="min-w-0 flex-1 truncate text-center text-sm font-semibold">
              {MONTH_NAMES[currentDate.month]} {currentDate.year}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handleNextMonth}
            >
              <ChevronRight className="h-4 w-4" />
              <span className="sr-only">Mes siguiente</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Métricas compactas del mes */}
      <MonthStats stats={monthStats} />

      {/* Barra compacta de filtros */}
      <CalendarFilters filter={filter} onFilterChange={setFilter} />

      {/* Contenido principal: Calendario / Agenda + Tareas del día */}
      <div className="order-3 grid gap-4 lg:grid-cols-3 lg:gap-6">
        <div className="space-y-4 lg:col-span-2">
          {viewMode === "month" ? (
            <MonthGrid
              matrix={matrix}
              eventsByDate={eventsByDate}
              selectedDate={selectedDate}
              today={today}
              filter={filter}
              onSelectDate={setSelectedDate}
            />
          ) : viewMode === "week" ? (
            <WeekView
              weekDays={weekDays}
              weekStart={weekStart}
              eventsByDate={eventsByDate}
              selectedDate={selectedDate}
              today={today}
              subjectById={subjectById}
              onSelectDate={setSelectedDate}
            />
          ) : (
            <AgendaView
              agendaDays={agendaDays}
              selectedDate={selectedDate}
              today={today}
              currentMonthName={MONTH_NAMES[currentDate.month]}
              currentYear={currentDate.year}
              subjectById={subjectById}
              onSelectDate={setSelectedDate}
              onToggleTaskDone={actions.toggleTaskDone}
            />
          )}
        </div>

        {/* Tareas del día seleccionado */}
        <div className="space-y-4">
          <DayDetailPanel
            selectedDate={selectedDate}
            today={today}
            selectedDayEvents={selectedDayEvents}
            subjectById={subjectById}
            studyByTask={study.byTask}
            allTasks={data.tasks}
            onToggleTaskDone={actions.toggleTaskDone}
            onDeleteTask={actions.deleteTask}
            onDeleteWorkout={actions.deleteWorkout}
          />
        </div>
      </div>
    </div>
  );
}
