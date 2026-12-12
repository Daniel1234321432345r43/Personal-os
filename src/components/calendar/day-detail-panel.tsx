import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResponsiveFormSheet } from "@/components/ui/responsive-form-sheet";
import { TaskForm } from "@/components/forms/task-form";
import { WorkoutForm } from "@/components/forms/workout-form";
import { formatDateLong, formatDuration } from "@/lib/format";
import { studyMinutesForTask } from "@/lib/study-summary";
import { cn } from "@/lib/utils";
import { getAllDayTasks, type DayEvents } from "./types";
import type { Subject, Task } from "@/lib/types";
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Check,
  Dumbbell,
  Clock,
  BookOpen,
} from "lucide-react";

interface DayDetailPanelProps {
  selectedDate: string;
  today: string;
  selectedDayEvents: DayEvents;
  subjectById: Map<string, Subject>;
  studyByTask: ReadonlyMap<string, number>;
  allTasks: Task[];
  onToggleTaskDone: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onDeleteWorkout: (id: string) => void;
  /** Título de la tarjeta (por defecto «Tareas del día»). */
  title?: string;
  /** Clases extra para la tarjeta contenedora (p. ej. `bg-muted/40` en Hoy). */
  className?: string;
  /** Enlace opcional en la cabecera (p. ej. «Calendario» desde Hoy). */
  headerLink?: { href: string; label: string };
}

export function DayDetailPanel({
  selectedDate,
  today,
  selectedDayEvents,
  subjectById,
  studyByTask,
  allTasks,
  onToggleTaskDone,
  onDeleteTask,
  onDeleteWorkout,
  title = "Tareas del día",
  className,
  headerLink,
}: DayDetailPanelProps) {
  const [activeModal, setActiveModal] = useState<"task" | "workout" | null>(null);

  const dayTasks = getAllDayTasks(selectedDayEvents);
  const selectedDayHasEvents =
    dayTasks.length > 0 || selectedDayEvents.workouts.length > 0;

  return (
    <Card className={className}>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <div className="min-w-0">
          <CardTitle className="text-base">{title}</CardTitle>
          <p className="text-xs text-muted-foreground">
            {formatDateLong(selectedDate)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {selectedDate === today && !headerLink && (
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 text-primary"
            >
              Hoy
            </Badge>
          )}
          {headerLink && (
            <Link
              href={headerLink.href}
              className="text-xs font-medium text-primary hover:underline"
            >
              {headerLink.label}
            </Link>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Botones de acción rápida para añadir al día seleccionado */}
        <div className="flex flex-wrap gap-1.5 border-b pb-3">
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs md:h-7"
            onClick={() =>
              setActiveModal(activeModal === "task" ? null : "task")
            }
          >
            <Plus className="mr-1 h-3 w-3" />
            Tarea / Examen
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs md:h-7"
            onClick={() =>
              setActiveModal(activeModal === "workout" ? null : "workout")
            }
          >
            <Plus className="mr-1 h-3 w-3" />
            Deporte
          </Button>
        </div>

        {/* Formularios desplegables (escritorio: inline; móvil: bottom sheet) */}
        {activeModal === "task" && (
          <div className="hidden rounded-lg border bg-muted/40 p-3 md:block">
            <p className="mb-2 text-xs font-semibold">
              Nueva tarea / examen para {selectedDate}:
            </p>
            <TaskForm
              initialDueDate={selectedDate}
              onDone={() => setActiveModal(null)}
            />
          </div>
        )}
        <ResponsiveFormSheet
          open={activeModal === "task"}
          onOpenChange={(open) => !open && setActiveModal(null)}
          title={`Nueva tarea para ${formatDateLong(selectedDate)}`}
        >
          <TaskForm
            initialDueDate={selectedDate}
            onDone={() => setActiveModal(null)}
          />
        </ResponsiveFormSheet>

        {activeModal === "workout" && (
          <div className="hidden rounded-lg border bg-muted/40 p-3 md:block">
            <p className="mb-2 text-xs font-semibold">
              Nuevo entrenamiento para {selectedDate}:
            </p>
            <WorkoutForm
              initialDate={selectedDate}
              onDone={() => setActiveModal(null)}
            />
          </div>
        )}
        <ResponsiveFormSheet
          open={activeModal === "workout"}
          onOpenChange={(open) => !open && setActiveModal(null)}
          title={`Nuevo entrenamiento para ${formatDateLong(selectedDate)}`}
        >
          <WorkoutForm
            initialDate={selectedDate}
            onDone={() => setActiveModal(null)}
          />
        </ResponsiveFormSheet>

        {/* Lista de tareas y eventos del día (con animación al cambiar de día) */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedDate}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {!selectedDayHasEvents ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                <CalendarIcon className="mx-auto mb-2 h-7 w-7 text-muted-foreground/40" />
                No hay tareas registradas para este día.
              </div>
            ) : (
              <div className="space-y-4 divide-y">
                {/* Exámenes, entregas y tareas */}
                {dayTasks.length > 0 && (
                  <div className="space-y-2 pt-2 first:pt-0">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Estudios y tareas
                    </p>
                    <ul className="space-y-2">
                      <AnimatePresence initial={false}>
                        {dayTasks.map((t) => {
                          const sub = t.subject_id
                            ? subjectById.get(t.subject_id)
                            : null;
                          const isDone = t.status === "done";
                          const studiedMinutes = studyMinutesForTask(
                            studyByTask,
                            t,
                            allTasks,
                          );
                          return (
                            <motion.li
                              key={t.id}
                              layout
                              initial={{ opacity: 0, y: -10, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{
                                opacity: 0,
                                x: 32,
                                transition: { duration: 0.25, ease: "easeInOut" },
                              }}
                              transition={{ duration: 0.25, ease: "easeOut" }}
                              className="flex items-start justify-between gap-2 rounded-lg border bg-card p-2.5 text-xs"
                            >
                              <div className="flex min-w-0 flex-1 items-start gap-2">
                                <button
                                  type="button"
                                  onClick={() => onToggleTaskDone(t.id)}
                                  className={cn(
                                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                                    isDone
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "border-input hover:border-primary",
                                  )}
                                  title="Marcar como hecha"
                                >
                                  {isDone && (
                                    <motion.span
                                      initial={{ scale: 0, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={{
                                        type: "spring",
                                        stiffness: 500,
                                        damping: 26,
                                      }}
                                      className="flex"
                                    >
                                      <Check className="h-3 w-3" />
                                    </motion.span>
                                  )}
                                </button>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={cn(
                                      "truncate font-medium",
                                      isDone && "line-through text-muted-foreground",
                                    )}
                                  >
                                    {t.title}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                                    <Badge variant="outline" className="py-0 text-[10px]">
                                      {t.type === "exam"
                                        ? "Examen"
                                        : t.type === "assignment"
                                          ? "Entrega"
                                          : t.type === "study_session"
                                            ? "Estudio"
                                            : "Tarea"}
                                    </Badge>
                                    {t.session_index && t.total_sessions && (
                                      <Badge
                                        variant="secondary"
                                        className="bg-indigo-500/10 py-0 text-[10px] text-indigo-700 dark:text-indigo-300"
                                      >
                                        Parte {t.session_index}/{t.total_sessions}
                                      </Badge>
                                    )}
                                    {sub && (
                                      <span
                                        className="rounded px-1.5 py-0.2 font-medium"
                                        style={{
                                          backgroundColor: `${sub.color}22`,
                                          color: sub.color,
                                        }}
                                      >
                                        {sub.name}
                                      </span>
                                    )}
                                    {t.estimated_minutes && (
                                      <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" /> {t.estimated_minutes} min
                                      </span>
                                    )}
                                    {studiedMinutes > 0 && (
                                      <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                                        <BookOpen className="h-3 w-3" />
                                        {formatDuration(studiedMinutes)} dedicados
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                onClick={() => onDeleteTask(t.id)}
                                title="Eliminar"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </motion.li>
                          );
                        })}
                      </AnimatePresence>
                    </ul>
                  </div>
                )}

                {/* Entrenamientos */}
                {selectedDayEvents.workouts.length > 0 && (
                  <div className="space-y-2 pt-3 first:pt-0">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Deporte y entrenamiento
                    </p>
                    <ul className="space-y-1.5">
                      <AnimatePresence initial={false}>
                        {selectedDayEvents.workouts.map((w) => (
                          <motion.li
                            key={w.id}
                            layout
                            initial={{ opacity: 0, y: -10, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{
                              opacity: 0,
                              x: 32,
                              transition: { duration: 0.25, ease: "easeInOut" },
                            }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="flex items-center justify-between rounded-lg border border-purple-500/20 bg-purple-500/5 p-2 text-xs text-purple-900 dark:text-purple-200"
                          >
                            <div className="min-w-0">
                              <p className="flex items-center gap-1 font-medium">
                                <Dumbbell className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">
                                  {w.activity_type} {w.title ? `· ${w.title}` : ""}
                                </span>
                              </p>
                              {w.notes && (
                                <p className="text-[11px] opacity-80">{w.notes}</p>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="font-semibold">
                                {formatDuration(w.duration_minutes)}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                onClick={() => onDeleteWorkout(w.id)}
                                title="Eliminar"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
