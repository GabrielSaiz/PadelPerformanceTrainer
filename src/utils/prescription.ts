import type { WorkoutExercise } from "../types/training";

export function formatTarget(item: WorkoutExercise, { compact = false } = {}): string {
  const { target } = item;
  if (target.kind === "instruction") {
    return target.note ?? "Calentamiento";
  }
  const sides = target.perSide ? (compact ? " / lado" : " por lado") : "";
  if (target.kind === "duration") {
    if (target.note) return `${item.sets} × ${target.note}`;
    return `${item.sets} × ${target.durationSeconds}${compact ? " s" : " segundos"}${sides}`;
  }
  const repetitions =
    target.minimumRepetitions !== undefined && target.maximumRepetitions !== undefined
      ? `${target.minimumRepetitions}–${target.maximumRepetitions}`
      : target.repetitions;
  return `${item.sets} × ${repetitions}${sides}`;
}

export function formatPrescription(item: WorkoutExercise): string {
  const { minimum, maximum } = item.restSeconds;
  const restText =
    maximum > 0
      ? ` · Descanso ${minimum === maximum ? `${minimum} s` : `${minimum}–${maximum} s`}`
      : "";
  return `${formatTarget(item)}${restText}`;
}
