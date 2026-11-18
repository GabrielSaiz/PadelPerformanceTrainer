import { ArrowRight, Check, Clock3, Dumbbell, ShieldCheck } from "lucide-react";
import { exercises } from "../data/exercises";
import { workouts } from "../data/trainingPlan";
import type { ExerciseProgress, Workout, WorkoutSession } from "../types/training";
import { WorkoutRunner } from "../components/WorkoutRunner";
import { ExerciseImage } from "../components/ExerciseImage";
import { formatTarget } from "../utils/prescription";
import { getWorkoutStatus, weekdayNames, type WorkoutStatus } from "../utils/weekPlan";

interface WorkoutPageProps {
  workout: Workout;
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  onSelectWorkout: (workoutId: string) => void;
  onStart: (workoutId: string) => void;
  onToggleSet: (exerciseId: string, setIndex: number) => boolean;
  onUpdateExercise: (
    exerciseId: string,
    update: (progress: ExerciseProgress) => ExerciseProgress,
  ) => void;
  onUpdateNotes: (notes: string) => void;
  onFinish: () => void;
}

const statusLabels: Record<WorkoutStatus, string | null> = {
  active: "En curso",
  completed: "Completada",
  today: "Hoy",
  missed: "Pendiente",
  upcoming: null,
};

export function WorkoutPage(props: WorkoutPageProps) {
  const {
    workout,
    sessions,
    activeSession,
    onToggleSet,
    onUpdateExercise,
    onUpdateNotes,
    onFinish,
  } = props;

  if (activeSession) {
    const activeWorkout = workouts.find(({ id }) => id === activeSession.workoutId);
    if (!activeWorkout) {
      throw new Error(`Workout data is missing for "${activeSession.workoutId}".`);
    }
    return (
      <div className="page-stack">
        {activeWorkout.id !== workout.id && (
          <div className="inline-notice" role="status">
            Tienes «{activeWorkout.name}» en curso. Finalízala para empezar «{workout.name}».
          </div>
        )}
        <WorkoutRunner
          workout={activeWorkout}
          session={activeSession}
          onToggleSet={onToggleSet}
          onUpdateExercise={onUpdateExercise}
          onUpdateNotes={onUpdateNotes}
          onFinish={onFinish}
        />
      </div>
    );
  }

  const now = new Date();
  const weekday = weekdayNames[workout.weekday];

  return (
    <div className="page-stack">
      <section className="workout-picker" aria-labelledby="workout-picker-title">
        <h2 id="workout-picker-title" className="eyebrow">ELIGE TU SESIÓN</h2>
        <div className="workout-picker-options">
          {workouts.map((option) => {
            const status = statusLabels[getWorkoutStatus(option, { now, sessions, activeSession })];
            return (
              <button
                key={option.id}
                type="button"
                className={`workout-picker-option${option.id === workout.id ? " is-selected" : ""}`}
                aria-pressed={option.id === workout.id}
                onClick={() => props.onSelectWorkout(option.id)}
              >
                <span className="workout-picker-day">{weekdayNames[option.weekday].slice(0, 3)}</span>
                <strong>{option.name}</strong>
                {status && <span className="workout-picker-status">{status}</span>}
              </button>
            );
          })}
        </div>
      </section>

      <div className="page-heading workout-heading">
        <div>
          <p className="eyebrow">SESIÓN DEL {weekday.toUpperCase()}</p>
          <h1>{workout.name}</h1>
          <p className="page-subtitle">{workout.focus}</p>
        </div>
        <span className="workout-duration">
          <Clock3 size={16} aria-hidden="true" />
          {workout.durationMinutes.minimum}–{workout.durationMinutes.maximum} min
        </span>
      </div>

      <div className="workout-intro-grid">
        <section className="workout-intro card-surface">
          <p className="eyebrow">OBJETIVO DE HOY</p>
          <h2>{workout.objective.title}</h2>
          <p>{workout.objective.text}</p>
          <button className="button button-dark" type="button" onClick={() => props.onStart(workout.id)}>
            Empezar entrenamiento <ArrowRight size={17} aria-hidden="true" />
          </button>
        </section>
        <aside className="safety-card" aria-label="Recordatorio de seguridad">
          <span><ShieldCheck size={18} aria-hidden="true" /></span>
          <div>
            <strong>Calidad antes que carga</strong>
            <p>
              {workout.advice && <>{workout.advice} </>}
              No entrenes al fallo. Para si aparece dolor o pierdes la técnica.
              Si es posible, entrena con supervisión profesional.
            </p>
          </div>
        </aside>
      </div>

      <section className="exercise-preview" aria-labelledby="exercise-preview-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{workout.exercises.length} EJERCICIOS</p>
            <h2 id="exercise-preview-title">Así será la sesión</h2>
          </div>
          <span className="preview-progress">
            <Check size={14} aria-hidden="true" /> {sessions.length} sesiones guardadas
          </span>
        </div>
        {workout.blocks.map((group) => {
          const groupExercises = workout.exercises.filter(
            (item) => item.block === group.id,
          );
          return (
            <section className="exercise-group" key={group.id}>
              <div className="exercise-group-heading">
                <div>
                  <h3>{group.title}</h3>
                  <p>{group.note}</p>
                </div>
                <span>{String(groupExercises.length).padStart(2, "0")}</span>
              </div>
              <div className="exercise-preview-list">
                {groupExercises.map((item, index) => {
                  const exercise = exercises.find(({ id }) => id === item.exerciseId);
                  if (!exercise) return null;
                  return (
                    <div key={item.exerciseId}>
                      <div className="exercise-preview-row">
                        <span className="exercise-index">{String(index + 1).padStart(2, "0")}</span>
                        <div className="exercise-preview-name">
                          <strong>{exercise.name}</strong>
                          <span>{exercise.equipment.length ? exercise.equipment.join(", ") : "Peso corporal"}</span>
                        </div>
                        <span className="exercise-prescription">{formatTarget(item, { compact: true })}</span>
                        {item.block === "strength" && (
                          <Dumbbell className="exercise-row-icon" size={16} aria-hidden="true" />
                        )}
                      </div>
                      <ExerciseImage exercise={exercise} />
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </section>
    </div>
  );
}
