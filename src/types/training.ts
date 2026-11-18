export interface Exercise {
  id: string;
  name: string;
  description: string;
  instructions: string[];
  equipment: string[];
  capacity: string;
  safetyTips: string[];
  imageFileName?: string;
}

export interface WorkoutExercise {
  exerciseId: string;
  block: string;
  sets: number;
  target: {
    kind: "repetitions" | "duration" | "instruction";
    repetitions?: number;
    minimumRepetitions?: number;
    maximumRepetitions?: number;
    durationSeconds?: number;
    perSide?: boolean;
    note?: string;
  };
  restSeconds: {
    minimum: number;
    maximum: number;
  };
}

export interface WorkoutBlock {
  id: string;
  title: string;
  note: string;
}

export interface Workout {
  id: string;
  name: string;
  weekday: number;
  durationMinutes: {
    minimum: number;
    maximum: number;
  };
  focus: string;
  description: string;
  objective: {
    title: string;
    text: string;
  };
  advice?: string;
  blocks: WorkoutBlock[];
  exercises: WorkoutExercise[];
}

export interface ExerciseProgress {
  completedSets: boolean[];
  loadKg?: number;
  notes: string;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  status: "in-progress" | "completed";
  startedAt: string;
  endedAt?: string;
  durationSeconds: number;
  notes: string;
  exerciseProgress: Record<string, ExerciseProgress>;
}

export interface ExerciseLog {
  exerciseId: string;
  completedSets: number;
  totalSets: number;
  loadKg?: number;
  notes: string;
}

export interface Assessment {
  date: string;
  test: string;
  value: number;
  unit: string;
  notes: string;
}

export interface PersistedAppState {
  version: 1;
  sessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
}
