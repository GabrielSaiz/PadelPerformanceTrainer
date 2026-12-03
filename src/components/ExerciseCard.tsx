import { Check, ChevronDown, Circle, Clock3, ShieldCheck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { exercises } from "../data/exercises";
import { formatPrescription } from "../utils/prescription";
import { ExerciseImage } from "./ExerciseImage";
import { AuditoryCue } from "./AuditoryCue";
import { CountdownPanel, type CountdownController } from "./RestTimer";
import { VisualCue } from "./VisualCue";
import type {
  ExerciseProgress,
  WorkoutExercise,
} from "../types/training";

interface ExerciseCardProps {
  item: WorkoutExercise;
  progress: ExerciseProgress | undefined;
  onToggleSet: (setIndex: number) => boolean;
  onUpdate: (update: (progress: ExerciseProgress) => ExerciseProgress) => void;
  timer: CountdownController;
}

export function ExerciseCard({
  item,
  progress,
  onToggleSet,
  onUpdate,
  timer,
}: ExerciseCardProps) {
  const isComplete = progress?.completedSets.filter(Boolean).length === item.sets;
  const [isCollapsed, setIsCollapsed] = useState(isComplete);
  const headingRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();

  useEffect(() => {
    if (isComplete && contentRef.current?.contains(document.activeElement)) {
      headingRef.current?.focus();
    }
    setIsCollapsed(isComplete);
  }, [isComplete]);

  const exercise = exercises.find(({ id }) => id === item.exerciseId);
  if (!exercise || !progress) {
    throw new Error(`Exercise data is missing for "${item.exerciseId}".`);
  }

  const completedSets = progress.completedSets.filter(Boolean).length;
  const durationSeconds = item.target.kind === "duration" ? item.target.durationSeconds : undefined;
  const auditoryRepetitions = item.target.kind === "repetitions" ? item.target.repetitions : undefined;
  if (item.exerciseId === "auditory-cue-movement" &&
      (auditoryRepetitions === undefined || !Number.isInteger(auditoryRepetitions) || auditoryRepetitions < 1)) {
    throw new Error("Auditory cue requires a positive number of repetitions.");
  }
  const exerciseCountdown =
    timer.countdown?.kind === "exercise" && timer.countdown.exerciseId === item.exerciseId
      ? timer.countdown
      : null;

  return (
    <article className={`runner-exercise${completedSets === item.sets ? " exercise-done" : ""}`}>
      <div className="runner-exercise-top">
        <div>
          <h3>
            <button
              ref={headingRef}
              className="exercise-collapse-toggle"
              type="button"
              aria-expanded={!isCollapsed}
              aria-controls={contentId}
              onClick={() => setIsCollapsed((current) => !current)}
            >
              {exercise.name}
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          </h3>
          {!isCollapsed && <p>{formatPrescription(item)}</p>}
        </div>
        {!isCollapsed && <span className="exercise-set-count">
          {completedSets}/{item.sets}
        </span>}
      </div>
      <div hidden={isCollapsed}>
        <ExerciseImage exercise={exercise} />
      </div>
      {timer.countdown?.exerciseId === item.exerciseId && (
        <CountdownPanel timer={timer} onCancel={() => {
          timer.cancel();
          headingRef.current?.focus();
        }} />
      )}
      <div id={contentId} ref={contentRef} hidden={isCollapsed}>
      {durationSeconds !== undefined && durationSeconds > 0 && (
        <button
          className="rest-start-button countdown-start"
          type="button"
          onClick={() => timer.begin("exercise", item.exerciseId, exercise.name, durationSeconds)}
        >
          <Clock3 size={14} aria-hidden="true" />
          Empezar · {durationSeconds} s
        </button>
      )}
      {item.exerciseId === "visual-cue-left-right" && (
        <VisualCue
          active={exerciseCountdown?.status === "running" && exerciseCountdown.phase === "exercise"}
          paused={exerciseCountdown?.status === "paused"}
          visible={exerciseCountdown?.phase === "exercise" && exerciseCountdown.status !== "finished"}
        />
      )}
      {item.exerciseId === "auditory-cue-movement" && auditoryRepetitions !== undefined && !isCollapsed && (
        timer.countdown === null
          ? <AuditoryCue key={progress.completedSets.join(",")} repetitions={auditoryRepetitions} />
          : <p>Continúa o cancela el cronómetro antes de iniciar las señales sonoras.</p>
      )}
      {item.block === "strength" && (
        <label className="load-input">
          <span>Carga usada</span>
          <span className="load-field">
            <input
              aria-label={`Carga en kilogramos para ${exercise.name}`}
              type="number"
              min="0"
              step="0.5"
              inputMode="decimal"
              value={progress.loadKg ?? ""}
              onChange={(event) => {
                const rawValue = event.target.value;
                const loadKg = rawValue === "" ? undefined : Number(rawValue);
                onUpdate((current) => ({
                  ...current,
                  loadKg:
                    loadKg !== undefined && Number.isFinite(loadKg) && loadKg >= 0
                      ? loadKg
                      : undefined,
                }));
              }}
            />
            <span>kg</span>
          </span>
        </label>
      )}

      <div className="set-list" role="group" aria-label={`Series de ${exercise.name}`}>
        {progress.completedSets.map((isComplete, index) => (
          <button
            className={`set-toggle${isComplete ? " set-complete" : ""}`}
            key={index}
            type="button"
            aria-pressed={isComplete}
            onClick={() => {
              if (!onToggleSet(index)) return;
              if (!isComplete && item.restSeconds.maximum > 0) {
                timer.begin("rest", item.exerciseId, exercise.name, item.restSeconds.maximum, index);
              } else if (isComplete && timer.countdown?.kind === "rest" &&
                         timer.countdown.exerciseId === item.exerciseId &&
                         timer.countdown.setIndex === index) {
                timer.cancel();
              }
            }}
          >
            {isComplete ? (
              <Check size={16} aria-hidden="true" />
            ) : (
              <Circle size={16} aria-hidden="true" />
            )}
            <span>Serie {index + 1}</span>
            <span className="set-toggle-status">{isComplete ? "Hecha" : "Marcar"}</span>
          </button>
        ))}
      </div>

      <label className="exercise-notes">
        <span>Nota</span>
        <input
          type="text"
          value={progress.notes}
          onChange={(event) =>
            onUpdate((current) => ({ ...current, notes: event.target.value }))
          }
          placeholder="Opcional"
        />
      </label>

      <details className="exercise-instructions">
        <summary>
          <ShieldCheck size={15} aria-hidden="true" />
          Técnica y seguridad
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
        <ul>
          {exercise.instructions.map((instruction) => (
            <li key={instruction}>{instruction}</li>
          ))}
          {exercise.safetyTips.map((tip) => (
            <li className="safety-tip" key={tip}>{tip}</li>
          ))}
        </ul>
      </details>
      </div>
    </article>
  );
}
