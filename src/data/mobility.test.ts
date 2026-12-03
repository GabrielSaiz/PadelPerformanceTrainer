import { describe, expect, it } from "vitest";
import { mobilityExercises } from "./mobilityExercises";
import { mobilityRoutines } from "./mobilityRoutines";
import { workouts } from "./trainingPlan";

describe("mobility catalog", () => {
  it("defines 24 complete exercises with concise three-line movement schematics", () => {
    expect(mobilityExercises).toHaveLength(24);
    expect(new Set(mobilityExercises.map(({ id }) => id)).size).toBe(24);
    for (const exercise of mobilityExercises) {
      expect(exercise.mobility.schematic).toHaveLength(3);
      expect(exercise.mobility.schematic.every((line) => line.length <= 32 && line.trim().length > 0)).toBe(true);
      for (const field of [exercise.name, exercise.capacity, exercise.mobility.bodyArea]) {
        expect(field.trim().length).toBeGreaterThan(0);
      }
      for (const field of [exercise.description, exercise.mobility.objective,
        exercise.mobility.initialPosition, exercise.mobility.breathing]) {
        expect(field.trim().length).toBeGreaterThan(10);
      }
      for (const list of [exercise.instructions, exercise.safetyTips, exercise.mobility.commonMistakes,
        exercise.mobility.techniqueTips, exercise.mobility.tags]) {
        expect(list.length).toBeGreaterThan(0);
        expect(list.every((text) => text.trim().length > 0)).toBe(true);
      }
    }
  });

  it("offers five independent routines outside the weekly plan without a combined general routine", () => {
    expect(mobilityRoutines.map(({ id }) => id)).toEqual(["activation", "thoracic", "hip", "lumbar", "posterior"]);
    expect(mobilityRoutines.map(({ exercises }) => exercises.length)).toEqual([5, 3, 7, 4, 5]);
    expect(mobilityRoutines.find(({ id }) => id === "hip")!.exercises.at(-1)?.exerciseId)
      .toBe("mobility_half_kneeling_hip_flexor_stretch");
    expect(mobilityRoutines.every(({ blocks }) => blocks.length === 1)).toBe(true);
    expect(mobilityRoutines.find(({ id }) => id === "lumbar")!.exercises.reduce((total, item) => total + item.estimatedSeconds, 0)).toBe(360);
    const ids = mobilityRoutines.flatMap(({ exercises }) => exercises.map(({ exerciseId }) => exerciseId));
    expect(new Set(ids).size).toBe(24);
    expect(workouts.flatMap(({ exercises }) => exercises).some(({ exerciseId }) => ids.includes(exerciseId))).toBe(false);
    for (const routine of mobilityRoutines) {
      for (const item of routine.exercises) {
        expect(mobilityExercises.some(({ id }) => id === item.exerciseId)).toBe(true);
        expect(routine.blocks.some(({ id }) => id === item.block)).toBe(true);
        expect(item.sets).toBe(item.target.perSide ? 2 : 1);
        expect(item.restSeconds).toEqual({ minimum: 0, maximum: 0 });
        expect(item.estimatedSeconds).toBeGreaterThan(0);
        if (item.target.kind === "duration") expect(item.target.durationSeconds).toBeGreaterThan(0);
        else expect(item.target.repetitions).toBeGreaterThan(0);
      }
    }
  });

  it("preserves explicit doses, combined pigeon phases and lumbar identities", () => {
    const all = mobilityRoutines.flatMap(({ exercises }) => exercises);
    expect(all.find(({ exerciseId }) => exerciseId === "mobility_supine_windshield_wipers")?.target)
      .toMatchObject({ repetitions: 8, perSide: true });
    expect(all.find(({ exerciseId }) => exerciseId === "mobility_pigeon_lean"))
      .toMatchObject({ sets: 2, target: { repetitions: 10, perSide: true }, holdSeconds: 30 });
    const lumbar = mobilityRoutines.find(({ id }) => id === "lumbar")!;
    expect(lumbar.exercises.map(({ exerciseId }) => exerciseId)).toEqual([
      "mobility_lumbar_quadruped_hip_rotations", "mobility_lumbar_supine_spinal_twist",
      "mobility_lumbar_figure_four_glute_bridge", "mobility_lumbar_prone_leg_crossover",
    ]);
    expect(lumbar.exercises[0].target.durationSeconds).toBe(60);
    expect(lumbar.exercises.slice(1).every(({ target }) => target.repetitions === 8 && target.perSide)).toBe(true);
  });
});
