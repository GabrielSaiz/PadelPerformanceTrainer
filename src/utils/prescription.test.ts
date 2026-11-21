import { describe, expect, it } from "vitest";
import { mondayWorkout, thursdayWorkout, wednesdayWorkout } from "../data/trainingPlan";
import { formatPrescription, formatTarget } from "./prescription";

const find = (workout: typeof mondayWorkout, exerciseId: string) =>
  workout.exercises.find((item) => item.exerciseId === exerciseId)!;

describe("prescription formatting", () => {
  it.each([
    [find(mondayWorkout, "goblet-squat"), "3 × 8–10 · Descanso 60–90 s", "3 × 8–10"],
    [find(mondayWorkout, "calf-raise"), "3 × 15 · Descanso 60 s", "3 × 15"],
    [find(mondayWorkout, "front-plank"), "3 × 30 segundos", "3 × 30 s"],
    [find(wednesdayWorkout, "agility-ladder"), "3 × 20 segundos · Descanso 45–60 s", "3 × 20 s"],
    [find(wednesdayWorkout, "visual-cue-left-right"), "4 × 30 segundos · Descanso 45–60 s", "4 × 30 s"],
    [find(mondayWorkout, "dynamic-mobility"), "Como parte del calentamiento de 8 min", "Como parte del calentamiento de 8 min"],
    [find(thursdayWorkout, "lateral-band-walk"), "2 × 10 por lado · Descanso 30–45 s", "2 × 10 / lado"],
    [find(thursdayWorkout, "single-leg-balance"), "2 × 30 segundos por lado · Descanso 30–45 s", "2 × 30 s / lado"],
    [find(thursdayWorkout, "side-plank"), "2 × 20–25 s por lado · Descanso 30–45 s", "2 × 20–25 s por lado"],
    [find(thursdayWorkout, "hip-flexor-stretch"), "1 × 30 s por lado", "1 × 30 s por lado"],
    [find(thursdayWorkout, "thoracic-mobility"), "1 × 8 por lado", "1 × 8 / lado"],
  ])("formats %o", (item, full, compact) => {
    expect(formatPrescription(item)).toBe(full);
    expect(formatTarget(item, { compact: true })).toBe(compact);
  });
});
