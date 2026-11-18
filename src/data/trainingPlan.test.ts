import { describe, expect, it } from "vitest";
import { exercises } from "./exercises";
import { mondayWorkout, thursdayWorkout, wednesdayWorkout, workouts } from "./trainingPlan";

describe("Monday workout", () => {
  it("preserves the exercises, doses, and recovery ranges from the MVP plan", () => {
    expect(mondayWorkout.durationMinutes).toEqual({ minimum: 45, maximum: 50 });
    expect(mondayWorkout.exercises).toHaveLength(14);

    expect(
      mondayWorkout.exercises.map(({ exerciseId, sets, target, restSeconds }) => ({
        exerciseId,
        sets,
        target:
          target.kind === "duration"
            ? `${target.durationSeconds} seconds`
            : target.kind === "instruction"
              ? "instruction"
              : target.minimumRepetitions !== undefined
                ? `${target.minimumRepetitions}-${target.maximumRepetitions} repetitions`
                : `${target.repetitions} repetitions${target.perSide ? " per side" : ""}`,
        restSeconds,
      })),
    ).toEqual([
      { exerciseId: "dynamic-mobility", sets: 1, target: "instruction", restSeconds: { minimum: 0, maximum: 0 } },
      { exerciseId: "bodyweight-squat", sets: 1, target: "15 repetitions", restSeconds: { minimum: 0, maximum: 0 } },
      { exerciseId: "alternating-lunge", sets: 1, target: "10 repetitions", restSeconds: { minimum: 0, maximum: 0 } },
      { exerciseId: "light-skipping", sets: 1, target: "20 seconds", restSeconds: { minimum: 0, maximum: 0 } },
      { exerciseId: "progressive-acceleration", sets: 1, target: "2 repetitions", restSeconds: { minimum: 0, maximum: 0 } },
      { exerciseId: "vertical-jump", sets: 3, target: "5 repetitions", restSeconds: { minimum: 60, maximum: 90 } },
      { exerciseId: "skater-jump", sets: 3, target: "4 repetitions per side", restSeconds: { minimum: 60, maximum: 90 } },
      { exerciseId: "broad-jump", sets: 2, target: "4 repetitions", restSeconds: { minimum: 60, maximum: 90 } },
      { exerciseId: "goblet-squat", sets: 3, target: "8-10 repetitions", restSeconds: { minimum: 60, maximum: 90 } },
      { exerciseId: "dumbbell-romanian-deadlift", sets: 3, target: "10 repetitions", restSeconds: { minimum: 60, maximum: 90 } },
      { exerciseId: "bulgarian-split-squat", sets: 3, target: "8 repetitions per side", restSeconds: { minimum: 60, maximum: 90 } },
      { exerciseId: "calf-raise", sets: 3, target: "15 repetitions", restSeconds: { minimum: 60, maximum: 60 } },
      { exerciseId: "front-plank", sets: 3, target: "30 seconds", restSeconds: { minimum: 0, maximum: 0 } },
      { exerciseId: "dead-bug", sets: 2, target: "10 repetitions per side", restSeconds: { minimum: 0, maximum: 0 } },
    ]);
  });

  it("references an existing exercise for every workout item", () => {
    const exerciseIds = new Set(exercises.map(({ id }) => id));
    expect(
      mondayWorkout.exercises.every(({ exerciseId }) => exerciseIds.has(exerciseId)),
    ).toBe(true);
  });
});

describe.each(workouts.map((workout) => [workout.name, workout] as const))("%s", (_, workout) => {
  it("references existing exercises once and only uses declared blocks", () => {
    const exerciseIds = new Set(exercises.map(({ id }) => id));
    const workoutExerciseIds = workout.exercises.map(({ exerciseId }) => exerciseId);
    const blockIds = workout.blocks.map(({ id }) => id);
    expect(workoutExerciseIds.filter((id) => !exerciseIds.has(id))).toEqual([]);
    expect(new Set(workoutExerciseIds).size).toBe(workoutExerciseIds.length);
    expect(workout.exercises.filter(({ block }) => !blockIds.includes(block))).toEqual([]);
    expect(blockIds.filter((id) => !workout.exercises.some(({ block }) => block === id))).toEqual([]);
  });
});

describe("Wednesday and Thursday workouts", () => {
  it("follow the doses from the MVP plan", () => {
    const summary = (workout: typeof mondayWorkout) =>
      workout.exercises
        .filter(({ target }) => target.kind !== "instruction")
        .map(({ exerciseId, sets, target, restSeconds }) =>
          `${exerciseId}:${sets}x${target.durationSeconds ?? target.repetitions}${target.kind === "duration" ? "s" : ""}${target.perSide ? "/side" : ""}:rest${restSeconds.minimum}-${restSeconds.maximum}`);

    expect(wednesdayWorkout.weekday).toBe(3);
    expect(wednesdayWorkout.durationMinutes).toEqual({ minimum: 35, maximum: 40 });
    expect(summary(wednesdayWorkout)).toEqual([
      "agility-ladder:3x20s:rest45-60", "quick-lateral-steps:3x15s:rest45-60", "lateral-movement-return:3x20s:rest45-60",
      "split-step-lateral-start:3x5/side:rest45-60", "drop-catch-tennis-ball:3x6:rest45-60", "visual-cue-left-right:4x15s:rest45-60",
      "auditory-cue-movement:3x5:rest45-60", "irregular-ball-reaction:3x20s:rest45-60", "lateral-movement-short:3x20s:rest45-60",
      "advance-brake-retreat:3x20s:rest45-60", "diagonal-movement-recovery:3x4:rest45-60",
    ]);

    expect(thursdayWorkout.weekday).toBe(4);
    expect(thursdayWorkout.durationMinutes).toEqual({ minimum: 20, maximum: 25 });
    expect(summary(thursdayWorkout)).toEqual([
      "monster-walk:2x10:rest30-45", "lateral-band-walk:2x10/side:rest30-45", "miniband-glute-bridge:2x12:rest30-45",
      "pallof-press:2x10/side:rest30-45", "side-plank:2x25s/side:rest30-45", "bird-dog:2x10/side:rest30-45", "single-leg-balance:2x30s/side:rest30-45",
      "hip-flexor-stretch:1x30s/side:rest0-0", "thoracic-mobility:1x8/side:rest0-0",
    ]);
  });

  it("uses the supplied illustrations and provides timed breaks for Thursday's active work", () => {
    const expectedImages = {
      "lateral-shuffle-warmup": "desplazamiento-lateral-suave.webp",
      "monster-walk": "monster-walk.webp",
      "lateral-band-walk": "lateral-walk-miniband.webp",
      "miniband-glute-bridge": "puente-gluteo-miniband.webp",
      "pallof-press": "pallof-press.webp",
      "side-plank": "plancha-lateral.webp",
      "bird-dog": "bird-dog.webp",
      "single-leg-balance": "equilibrio-a-una-pierna.webp",
      "hip-flexor-stretch": "estiramiento-flexores-cadera.webp",
      "thoracic-mobility": "movilidad-toracica.webp",
    };

    for (const [exerciseId, imageFileName] of Object.entries(expectedImages)) {
      expect(exercises.find(({ id }) => id === exerciseId)?.imageFileName).toBe(imageFileName);
    }

    for (const item of thursdayWorkout.exercises) {
      if (item.block === "mobility") {
        expect(item.restSeconds).toEqual({ minimum: 0, maximum: 0 });
        continue;
      }
      expect(item.restSeconds).toEqual({ minimum: 30, maximum: 45 });
    }
  });
});
