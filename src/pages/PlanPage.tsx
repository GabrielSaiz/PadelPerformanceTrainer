import { ArrowRight, Check, Circle } from "lucide-react";
import { workouts } from "../data/trainingPlan";
import type { WorkoutSession } from "../types/training";
import { getMondayOfWeek } from "../utils/format";
import { getWorkoutStatus, weekdayNames } from "../utils/weekPlan";

interface PlanPageProps {
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  onOpenWorkout: (workoutId: string) => void;
}

const weekPlan = [
  { day: 1, type: "Complementario", detail: "45–50 min", workoutId: "monday-strength-power" },
  { day: 2, title: "Recuperación", type: "Descanso", detail: "Día libre", status: "rest" },
  { day: 3, type: "Complementario", detail: "35–40 min", workoutId: "wednesday-agility-reaction" },
  { day: 4, type: "Pádel + complementario", detail: "20–25 min opcionales", workoutId: "thursday-activation-core" },
  { day: 5, title: "Entrenamiento de pádel", type: "Pádel", detail: "Sesión exigente", status: "padel" },
  { day: 6, title: "Recuperación activa", type: "Libre", detail: "Actividad recreativa", status: "rest" },
  { day: 0, title: "Descanso", type: "Recuperación", detail: "Recarga para la semana", status: "rest" },
] as const;

export function PlanPage({
  sessions,
  activeSession,
  onOpenWorkout,
}: PlanPageProps) {
  const now = new Date();
  const monday = getMondayOfWeek(now);

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TU PLAN DE ENTRENAMIENTO</p>
          <h1>Una semana equilibrada.</h1>
          <p className="page-subtitle">
            Tres sesiones complementarias, colocadas alrededor del pádel.
          </p>
        </div>
        <span className="plan-week-label">
          Semana del{" "}
          {new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }).format(monday)}
        </span>
      </div>

      <section className="calendar-list" aria-label="Calendario semanal">
        {weekPlan.map((item, index) => {
          const date = new Date(monday);
          date.setDate(monday.getDate() + index);
          const label = weekdayNames[item.day];
          const workout =
            "workoutId" in item ? workouts.find(({ id }) => id === item.workoutId) : undefined;
          if ("workoutId" in item && !workout) {
            throw new Error(`Workout data is missing for "${item.workoutId}".`);
          }
          const status = workout
            ? getWorkoutStatus(workout, { now, sessions, activeSession })
            : undefined;
          const title = workout?.name ?? ("title" in item ? item.title : "");

          return (
            <article
              className={`calendar-item calendar-${workout ? "available" : "status" in item ? item.status : ""}${status === "completed" ? " calendar-completed" : ""}`}
              key={item.day}
            >
              <div className="calendar-date">
                <span>{label.slice(0, 3)}</span>
                <strong>{date.getDate()}</strong>
              </div>
              <div className="calendar-item-main">
                <div className="calendar-title-row">
                  <h2>{title}</h2>
                  {status === "completed" ? (
                    <span className="calendar-status status-done">
                      <Check size={13} aria-hidden="true" /> Completada
                    </span>
                  ) : status === "active" ? (
                    <span className="calendar-status status-active">En curso</span>
                  ) : status === "today" ? (
                    <span className="calendar-status status-active">Hoy</span>
                  ) : status === "missed" ? (
                    <span className="calendar-status status-soon">Pendiente</span>
                  ) : null}
                </div>
                <p>{item.type} <span aria-hidden="true">·</span> {item.detail}</p>
              </div>
              {workout ? (
                <button
                  className="calendar-action"
                  type="button"
                  aria-label={`Abrir sesión: ${workout.name}`}
                  onClick={() => onOpenWorkout(workout.id)}
                >
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              ) : (
                <span className="calendar-rest-icon" aria-hidden="true">
                  <Circle size={16} />
                </span>
              )}
            </article>
          );
        })}
      </section>
      <p className="calendar-footnote">
        Ajusta o reduce la sesión si notas fatiga, molestias o una semana de pádel más exigente.
      </p>
    </div>
  );
}
