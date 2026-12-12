"use client";

import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateLong, todayKey } from "@/lib/format";
import { useStudyLog } from "@/lib/study-log";
import { useData } from "@/components/providers/data-provider";
import { useSettings } from "@/components/providers/settings-provider";
import { SyncErrorBanner } from "@/components/layout/sync-error-banner";
import { DayDetailPanel } from "@/components/calendar/day-detail-panel";
import { getEventsForDate } from "@/components/calendar/types";
import { StatCards } from "./stat-cards";
import { SleepCard } from "./sleep-card";
import { SecretaryChat } from "./secretary-chat";
import { UpcomingTasks } from "./upcoming-tasks";
import { StudyToday } from "./study-today";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 20) return "Buenas tardes";
  return "Buenas noches";
}

function LoadingState() {
  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-[340px] lg:col-span-2" />
        <Skeleton className="h-[340px]" />
      </div>
    </div>
  );
}

export function DashboardClient() {
  const { data, hydrated, actions } = useData();
  const { settings } = useSettings();
  const study = useStudyLog();
  const today = todayKey();

  const subjectById = useMemo(
    () => new Map(data.subjects.map((s) => [s.id, s])),
    [data.subjects],
  );

  const todayEvents = useMemo(
    () => getEventsForDate(data.tasks, data.workouts, today),
    [data.tasks, data.workouts, today],
  );

  if (!hydrated) return <LoadingState />;

  const userName = settings.userName?.trim();

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <header>
        <p className="text-sm text-muted-foreground">
          {formatDateLong(new Date().toISOString())}
        </p>
        <h1 className="break-words text-2xl font-semibold tracking-tight">
          {greeting()}
          {userName && <span className="text-primary">, {userName}</span>}
        </h1>
      </header>

      <SyncErrorBanner />

      <StatCards data={data} />

      <div className="grid min-w-0 gap-6 lg:grid-cols-3">
        {/* Secretario IA (chat) — una sola tarjeta limpia, sin cajas anidadas */}
        <SecretaryChat />

        {/* Columna derecha */}
        <div className="min-w-0 space-y-6">
          {/* Sueño */}
          <SleepCard data={data} />

          {/* Tareas del día (misma vista que en el calendario, centrada en hoy) */}
          <DayDetailPanel
            selectedDate={today}
            today={today}
            selectedDayEvents={todayEvents}
            subjectById={subjectById}
            studyByTask={study.byTask}
            allTasks={data.tasks}
            onToggleTaskDone={actions.toggleTaskDone}
            onDeleteTask={actions.deleteTask}
            onDeleteWorkout={actions.deleteWorkout}
            className="bg-muted/40"
            headerLink={{ href: "/calendar", label: "Ver calendario" }}
          />

          {/* Exámenes y tareas van en tarjetas distintas: mezclados, los
              exámenes de la próxima semana escondían las entregas. */}
          {/* En móvil los exámenes ya encabezan «Hoy»; aquí solo en escritorio. */}
          <Card className="hidden bg-muted/40 lg:block">
            <CardContent className="pt-4">
              <UpcomingTasks data={data} kind="exams" />
            </CardContent>
          </Card>

          <Card className="bg-muted/40">
            <CardContent className="pt-4">
              <UpcomingTasks data={data} kind="tasks" />
            </CardContent>
          </Card>

          {/* A qué has dedicado el tiempo hoy con el Pomodoro, con el total
              acumulado de cada trabajo al desplegarlo. */}
          <Card className="bg-muted/40">
            <CardContent className="pt-4">
              <StudyToday />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
