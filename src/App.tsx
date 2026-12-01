import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";
import { AppShell, type AppPage } from "./components/AppShell";
import { DashboardPage } from "./pages/DashboardPage";
import { HistoryPage } from "./pages/HistoryPage";
import { PlanPage } from "./pages/PlanPage";
import { WorkoutPage } from "./pages/WorkoutPage";
import { ExercisesPage } from "./pages/ExercisesPage";
import { MobilityPage } from "./pages/MobilityPage";
import { createMobilitySession } from "./types/mobility";
import { useTrainingSession } from "./hooks/useTrainingSession";
import { workouts } from "./data/trainingPlan";
import { getSuggestedWorkout } from "./utils/weekPlan";

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>("home");
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null);
  const [mobilitySession, setMobilitySession] = useState(createMobilitySession);
  const {
    state,
    error,
    clearError,
    startWorkout,
    toggleSet,
    updateExerciseProgress,
    updateSessionNotes,
    finishWorkout,
    importHistory,
  } = useTrainingSession();

  if (!state) {
    return (
      <div className="storage-error">
        <AlertTriangle size={25} aria-hidden="true" />
        <h1>No se pudieron cargar tus datos</h1>
        <p>{error}</p>
        <p>
          No hemos sobrescrito la información guardada. Comprueba el almacenamiento
          del navegador e inténtalo de nuevo.
        </p>
        <button className="button button-dark" type="button" onClick={() => window.location.reload()}>
          Volver a intentar
        </button>
      </div>
    );
  }

  const suggestion = getSuggestedWorkout({
    now: new Date(),
    sessions: state.sessions,
    activeSession: state.activeSession,
  });
  const selectedWorkout =
    workouts.find(({ id }) => id === selectedWorkoutId) ?? suggestion.workout;

  function openWorkout(workoutId: string) {
    setSelectedWorkoutId(workoutId);
    setActivePage("workout");
  }

  return (
    <AppShell activePage={activePage} onNavigate={setActivePage}>
      {error && (
        <div className="error-banner" role="alert">
          <AlertTriangle size={17} aria-hidden="true" />
          <span>{error}</span>
          <button type="button" onClick={clearError} aria-label="Cerrar aviso">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {activePage === "home" && (
        <DashboardPage
          sessions={state.sessions}
          suggestion={suggestion}
          onNavigate={setActivePage}
          onOpenWorkout={openWorkout}
        />
      )}
      {activePage === "plan" && (
        <PlanPage
          sessions={state.sessions}
          activeSession={state.activeSession}
          onOpenWorkout={openWorkout}
        />
      )}
      {activePage === "workout" && (
        <WorkoutPage
          workout={selectedWorkout}
          sessions={state.sessions}
          activeSession={state.activeSession}
          onSelectWorkout={setSelectedWorkoutId}
          onStart={startWorkout}
          onToggleSet={toggleSet}
          onUpdateExercise={updateExerciseProgress}
          onUpdateNotes={updateSessionNotes}
          onFinish={() => {
            finishWorkout();
            setSelectedWorkoutId(null);
          }}
        />
      )}
      {activePage === "history" && <HistoryPage sessions={state.sessions} onImport={importHistory} />}
      {activePage === "exercises" && <ExercisesPage />}
      {activePage === "mobility" && <MobilityPage session={mobilitySession} onChange={setMobilitySession} />}
    </AppShell>
  );
}
