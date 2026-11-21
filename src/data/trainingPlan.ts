import type { Workout, WorkoutExercise } from "../types/training";

const noRest = { minimum: 0, maximum: 0 };
const agilityRest = { minimum: 45, maximum: 60 };
const activationRest = { minimum: 30, maximum: 45 };

function warmupStep(exerciseId: string, note: string): WorkoutExercise {
  return { exerciseId, block: "warmup", sets: 1, target: { kind: "instruction", note }, restSeconds: noRest };
}

export const mondayWorkout: Workout = {
  id: "monday-strength-power",
  name: "Fuerza y potencia de piernas",
  weekday: 1,
  durationMinutes: { minimum: 45, maximum: 50 },
  focus: "Fuerza funcional, saltos y control del core",
  description: "Fuerza funcional y potencia para llegar a cada bola con más control.",
  objective: {
    title: "Muévete bien. Después, más rápido.",
    text: "Aterrizajes estables, repeticiones limpias y suficiente descanso para mantener la calidad en cada esfuerzo.",
  },
  blocks: [
    { id: "warmup", title: "Calentamiento", note: "8 min · Prepara el cuerpo" },
    { id: "plyometrics", title: "A · Potencia", note: "Aterrizajes silenciosos y estables" },
    { id: "strength", title: "B · Fuerza", note: "Técnica sólida, sin llegar al fallo" },
    { id: "core", title: "C · Core", note: "Control y estabilidad" },
  ],
  exercises: [
    {
      exerciseId: "dynamic-mobility",
      block: "warmup",
      sets: 1,
      target: { kind: "instruction", note: "Como parte del calentamiento de 8 min" },
      restSeconds: { minimum: 0, maximum: 0 },
    },
    {
      exerciseId: "bodyweight-squat",
      block: "warmup",
      sets: 1,
      target: { kind: "repetitions", repetitions: 15 },
      restSeconds: { minimum: 0, maximum: 0 },
    },
    {
      exerciseId: "alternating-lunge",
      block: "warmup",
      sets: 1,
      target: { kind: "repetitions", repetitions: 10 },
      restSeconds: { minimum: 0, maximum: 0 },
    },
    {
      exerciseId: "light-skipping",
      block: "warmup",
      sets: 1,
      target: { kind: "duration", durationSeconds: 20 },
      restSeconds: { minimum: 0, maximum: 0 },
    },
    {
      exerciseId: "progressive-acceleration",
      block: "warmup",
      sets: 1,
      target: { kind: "repetitions", repetitions: 2 },
      restSeconds: { minimum: 0, maximum: 0 },
    },
    {
      exerciseId: "vertical-jump",
      block: "plyometrics",
      sets: 3,
      target: { kind: "repetitions", repetitions: 5 },
      restSeconds: { minimum: 60, maximum: 90 },
    },
    {
      exerciseId: "skater-jump",
      block: "plyometrics",
      sets: 3,
      target: { kind: "repetitions", repetitions: 4, perSide: true },
      restSeconds: { minimum: 60, maximum: 90 },
    },
    {
      exerciseId: "broad-jump",
      block: "plyometrics",
      sets: 2,
      target: { kind: "repetitions", repetitions: 4 },
      restSeconds: { minimum: 60, maximum: 90 },
    },
    {
      exerciseId: "goblet-squat",
      block: "strength",
      sets: 3,
      target: {
        kind: "repetitions",
        minimumRepetitions: 8,
        maximumRepetitions: 10,
      },
      restSeconds: { minimum: 60, maximum: 90 },
    },
    {
      exerciseId: "dumbbell-romanian-deadlift",
      block: "strength",
      sets: 3,
      target: { kind: "repetitions", repetitions: 10 },
      restSeconds: { minimum: 60, maximum: 90 },
    },
    {
      exerciseId: "bulgarian-split-squat",
      block: "strength",
      sets: 3,
      target: { kind: "repetitions", repetitions: 8, perSide: true },
      restSeconds: { minimum: 60, maximum: 90 },
    },
    {
      exerciseId: "calf-raise",
      block: "strength",
      sets: 3,
      target: { kind: "repetitions", repetitions: 15 },
      restSeconds: { minimum: 60, maximum: 60 },
    },
    {
      exerciseId: "front-plank",
      block: "core",
      sets: 3,
      target: { kind: "duration", durationSeconds: 30 },
      restSeconds: { minimum: 0, maximum: 0 },
    },
    {
      exerciseId: "dead-bug",
      block: "core",
      sets: 2,
      target: { kind: "repetitions", repetitions: 10, perSide: true },
      restSeconds: { minimum: 0, maximum: 0 },
    },
  ],
};

export const wednesdayWorkout: Workout = {
  id: "wednesday-agility-reaction",
  name: "Agilidad y reacción",
  weekday: 3,
  durationMinutes: { minimum: 35, maximum: 40 },
  focus: "Velocidad de pies, reacción y desplazamientos específicos de pádel",
  description: "Pies rápidos y respuestas precisas para llegar antes a cada bola.",
  objective: {
    title: "Rápido, pero siempre preciso.",
    text: "Haz pausas suficientes para que cada repetición sea rápida y limpia. No es un circuito de agotamiento.",
  },
  blocks: [
    { id: "warmup", title: "Calentamiento", note: "8 min · Prepara el cuerpo" },
    { id: "footwork", title: "A · Velocidad de pies", note: "Pasos cortos, rápidos y precisos" },
    { id: "reaction", title: "B · Reacción", note: "Responde rápido y frena con control" },
    { id: "padel-movement", title: "C · Desplazamientos de pádel", note: "Calidad antes que agotamiento" },
  ],
  exercises: [
    warmupStep("dynamic-mobility", "Como parte del calentamiento de 8 min"),
    warmupStep("light-skipping", "Suave, como parte del calentamiento"),
    warmupStep("lateral-shuffle-warmup", "Suaves, como parte del calentamiento"),
    warmupStep("progressive-acceleration", "Aceleraciones y frenadas progresivas"),
    { exerciseId: "agility-ladder", block: "footwork", sets: 3, target: { kind: "duration", durationSeconds: 20 }, restSeconds: agilityRest },
    { exerciseId: "quick-lateral-steps", block: "footwork", sets: 3, target: { kind: "duration", durationSeconds: 15 }, restSeconds: agilityRest },
    { exerciseId: "lateral-movement-return", block: "footwork", sets: 3, target: { kind: "duration", durationSeconds: 20 }, restSeconds: agilityRest },
    { exerciseId: "split-step-lateral-start", block: "footwork", sets: 3, target: { kind: "repetitions", repetitions: 5, perSide: true }, restSeconds: agilityRest },
    { exerciseId: "drop-catch-tennis-ball", block: "reaction", sets: 3, target: { kind: "repetitions", repetitions: 6 }, restSeconds: agilityRest },
    { exerciseId: "visual-cue-left-right", block: "reaction", sets: 4, target: { kind: "duration", durationSeconds: 30 }, restSeconds: agilityRest },
    { exerciseId: "auditory-cue-movement", block: "reaction", sets: 3, target: { kind: "repetitions", repetitions: 5 }, restSeconds: agilityRest },
    { exerciseId: "irregular-ball-reaction", block: "reaction", sets: 3, target: { kind: "duration", durationSeconds: 20 }, restSeconds: agilityRest },
    { exerciseId: "lateral-movement-short", block: "padel-movement", sets: 3, target: { kind: "duration", durationSeconds: 20 }, restSeconds: agilityRest },
    { exerciseId: "advance-brake-retreat", block: "padel-movement", sets: 3, target: { kind: "duration", durationSeconds: 20 }, restSeconds: agilityRest },
    { exerciseId: "diagonal-movement-recovery", block: "padel-movement", sets: 3, target: { kind: "repetitions", repetitions: 4 }, restSeconds: agilityRest },
  ],
};

export const thursdayWorkout: Workout = {
  id: "thursday-activation-core",
  name: "Pádel técnico + activación",
  weekday: 4,
  durationMinutes: { minimum: 20, maximum: 25 },
  focus: "Activación con miniband, core y estabilidad después del pádel técnico",
  description: "Activación, core y estabilidad para cerrar el día de técnica.",
  objective: {
    title: "Solo si llegas recuperado.",
    text: "Hazla después de la sesión técnica de pádel. Prioriza el control y la estabilidad sobre la intensidad.",
  },
  advice: "Si el pádel técnico ha sido más exigente de lo habitual, reduce o elimina esta sesión.",
  blocks: [
    { id: "activation", title: "A · Activación con miniband", note: "Cadera y glúteos activos" },
    { id: "core", title: "B · Core y estabilidad", note: "Control antes que velocidad" },
    { id: "mobility", title: "C · Movilidad", note: "Suave, sin forzar el rango" },
  ],
  exercises: [
    { exerciseId: "monster-walk", block: "activation", sets: 2, target: { kind: "repetitions", repetitions: 10 }, restSeconds: activationRest },
    { exerciseId: "lateral-band-walk", block: "activation", sets: 2, target: { kind: "repetitions", repetitions: 10, perSide: true }, restSeconds: activationRest },
    { exerciseId: "miniband-glute-bridge", block: "activation", sets: 2, target: { kind: "repetitions", repetitions: 12 }, restSeconds: activationRest },
    { exerciseId: "pallof-press", block: "core", sets: 2, target: { kind: "repetitions", repetitions: 10, perSide: true }, restSeconds: activationRest },
    { exerciseId: "side-plank", block: "core", sets: 2, target: { kind: "duration", durationSeconds: 25, perSide: true, note: "20–25 s por lado" }, restSeconds: activationRest },
    { exerciseId: "bird-dog", block: "core", sets: 2, target: { kind: "repetitions", repetitions: 10, perSide: true }, restSeconds: activationRest },
    { exerciseId: "single-leg-balance", block: "core", sets: 2, target: { kind: "duration", durationSeconds: 30, perSide: true }, restSeconds: activationRest },
    { exerciseId: "dynamic-mobility", block: "mobility", sets: 1, target: { kind: "instruction", note: "Movilidad de tobillo y cadera" }, restSeconds: noRest },
    { exerciseId: "hip-flexor-stretch", block: "mobility", sets: 1, target: { kind: "duration", durationSeconds: 30, perSide: true, note: "30 s por lado" }, restSeconds: noRest },
    { exerciseId: "thoracic-mobility", block: "mobility", sets: 1, target: { kind: "repetitions", repetitions: 8, perSide: true }, restSeconds: noRest },
  ],
};

export const workouts: Workout[] = [mondayWorkout, wednesdayWorkout, thursdayWorkout];
