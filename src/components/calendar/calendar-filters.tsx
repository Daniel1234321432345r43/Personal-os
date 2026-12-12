import { Button } from "@/components/ui/button";
import type { FilterType } from "./types";
import {
  ListFilter,
  Layers,
  GraduationCap,
  CheckCircle2,
  Dumbbell,
} from "lucide-react";

interface CalendarFiltersProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

const FILTERS: {
  id: FilterType;
  label: string;
  shortLabel?: string;
  icon: typeof Layers;
}[] = [
  { id: "all", label: "Todo", icon: Layers },
  {
    id: "academic",
    label: "Exámenes y entregas",
    shortLabel: "Exámenes",
    icon: GraduationCap,
  },
  { id: "tasks", label: "Tareas", icon: CheckCircle2 },
  { id: "sport", label: "Deporte", icon: Dumbbell },
];

export function CalendarFilters({ filter, onFilterChange }: CalendarFiltersProps) {
  return (
    <div className="order-2 flex flex-wrap items-center gap-1.5">
      <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
        <ListFilter className="h-3 w-3" />
        <span className="hidden sm:inline">Filtrar:</span>
      </span>
      {FILTERS.map(({ id, label, shortLabel, icon: Icon }) => (
        <Button
          key={id}
          variant={filter === id ? "default" : "outline"}
          size="sm"
          className="h-7 rounded-full px-2.5 text-[11px] sm:text-xs"
          onClick={() => onFilterChange(id)}
        >
          <Icon className="mr-1 h-3 w-3" />
          {shortLabel ? (
            <>
              <span className="sm:hidden">{shortLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </>
          ) : (
            label
          )}
        </Button>
      ))}
    </div>
  );
}
