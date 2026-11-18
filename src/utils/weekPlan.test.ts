import { describe, expect, it } from "vitest";
import { mondayWorkout, thursdayWorkout, wednesdayWorkout } from "../data/trainingPlan";
import type { WorkoutSession } from "../types/training";
import { getSuggestedWorkout, getWorkoutDate, getWorkoutStatus } from "./weekPlan";

const tuesday = new Date("2026-11-17T10:00:00");
const wednesday = new Date("2026-11-18T10:00:00");
const friday = new Date("2026-11-20T10:00:00");

function session(workoutId: string, startedAt: string, status: WorkoutSession["status"] = "completed"): WorkoutSession {
  return { id: `${workoutId}-${startedAt}`, workoutId, status, startedAt, durationSeconds: 0, notes: "", exerciseProgress: {} };
}

describe("week plan", () => {
  it("dates each workout within the current week", () => {
    expect(getWorkoutDate(mondayWorkout, wednesday).toDateString()).toBe(new Date("2026-11-16").toDateString());
    expect(getWorkoutDate(thursdayWorkout, wednesday).toDateString()).toBe(new Date("2026-11-19").toDateString());
  });

  it("classifies workouts relative to today and this week's history", () => {
    const context = {
      now: wednesday,
      sessions: [session(thursdayWorkout.id, "2026-11-12T18:00:00")],
      activeSession: null,
    };
    expect(getWorkoutStatus(mondayWorkout, context)).toBe("missed");
    expect(getWorkoutStatus(wednesdayWorkout, context)).toBe("today");
    expect(getWorkoutStatus(thursdayWorkout, context)).toBe("upcoming");
    expect(getWorkoutStatus(mondayWorkout, {
      ...context,
      sessions: [session(mondayWorkout.id, "2026-11-17T18:00:00")],
    })).toBe("completed");
    expect(getWorkoutStatus(mondayWorkout, {
      ...context,
      activeSession: session(mondayWorkout.id, "2026-11-18T09:00:00", "in-progress"),
    })).toBe("active");
  });

  it.each([
    ["a missed Monday on Tuesday", tuesday, [], mondayWorkout.id, "missed"],
    ["today's workout before a missed one", wednesday, [], wednesdayWorkout.id, "today"],
    ["the first pending workout when today is done", wednesday,
      [session(wednesdayWorkout.id, "2026-11-18T08:00:00")], mondayWorkout.id, "missed"],
    ["an upcoming workout when the earlier ones are done", tuesday,
      [session(mondayWorkout.id, "2026-11-16T08:00:00")], wednesdayWorkout.id, "upcoming"],
    ["next week's first workout when the week is complete", friday,
      [mondayWorkout, wednesdayWorkout, thursdayWorkout].map(({ id }) => session(id, "2026-11-19T08:00:00")),
      mondayWorkout.id, "completed"],
  ])("suggests %s", (_, now, sessions, workoutId, status) => {
    const suggestion = getSuggestedWorkout({ now, sessions, activeSession: null });
    expect(suggestion.workout.id).toBe(workoutId);
    expect(suggestion.status).toBe(status);
  });

  it("always suggests the workout in progress", () => {
    const suggestion = getSuggestedWorkout({
      now: wednesday,
      sessions: [],
      activeSession: session(thursdayWorkout.id, "2026-11-18T09:00:00", "in-progress"),
    });
    expect(suggestion).toEqual({ workout: thursdayWorkout, status: "active" });
  });
});
