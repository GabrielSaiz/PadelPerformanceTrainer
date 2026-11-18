import { workouts } from "../data/trainingPlan";
import type { Workout, WorkoutSession } from "../types/training";
import { getMondayOfWeek } from "./format";

export const weekdayNames = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export type WorkoutStatus = "active" | "completed" | "today" | "missed" | "upcoming";

export interface WeekContext {
  now: Date;
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
}

function weekPosition(weekday: number): number {
  return (weekday + 6) % 7;
}

export function getWorkoutDate(workout: Workout, now: Date): Date {
  const date = getMondayOfWeek(now);
  date.setDate(date.getDate() + weekPosition(workout.weekday));
  return date;
}

export function getCompletedWorkoutIds(sessions: WorkoutSession[], now: Date): Set<string> {
  const monday = getMondayOfWeek(now);
  return new Set(
    sessions
      .filter((session) => new Date(session.startedAt) >= monday)
      .map(({ workoutId }) => workoutId),
  );
}

export function getWorkoutStatus(workout: Workout, { now, sessions, activeSession }: WeekContext): WorkoutStatus {
  if (activeSession?.workoutId === workout.id) return "active";
  if (getCompletedWorkoutIds(sessions, now).has(workout.id)) return "completed";
  const difference = weekPosition(workout.weekday) - weekPosition(now.getDay());
  if (difference === 0) return "today";
  return difference < 0 ? "missed" : "upcoming";
}

/**
 * Picks the workout to propose: the active one, then today's pending one, then the first
 * pending one of the week. When every workout is done, it proposes the first one again.
 */
export function getSuggestedWorkout(context: WeekContext): { workout: Workout; status: WorkoutStatus } {
  const withStatus = workouts.map((workout) => ({ workout, status: getWorkoutStatus(workout, context) }));
  return (
    withStatus.find(({ status }) => status === "active") ??
    withStatus.find(({ status }) => status === "today") ??
    withStatus.find(({ status }) => status !== "completed") ??
    withStatus[0]
  );
}
