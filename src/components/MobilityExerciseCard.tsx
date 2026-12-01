import { Check, Circle, Clock3 } from "lucide-react";
import { ExerciseImage } from "./ExerciseImage";
import { CountdownPanel, type CountdownController } from "./RestTimer";
import type { MobilityExercise, MobilityRoutineExercise } from "../types/mobility";

const suppliedImages = import.meta.glob("/public/images/exercises/mobility_*.webp", {
  eager: true, query: "?url", import: "default",
});

export function MobilityExerciseCard({ exercise, item, completedSets, started, timer, onToggleSet }: {
  exercise: MobilityExercise;
  item: MobilityRoutineExercise;
  completedSets: boolean[];
  started: boolean;
  timer: CountdownController;
  onToggleSet: (index: number) => void;
}) {
  const { mobility } = exercise;
  const { target } = item;
  const seconds = target.kind === "duration" ? target.durationSeconds : item.holdSeconds;
  const isComplete = completedSets.filter(Boolean).length === item.sets;
  const hasImage = `/public/images/exercises/${exercise.imageFileName}` in suppliedImages;
  const dose = target.note ?? (target.kind === "duration"
    ? `${target.durationSeconds} segundos${target.perSide ? " por lado" : " en total"}`
    : `${target.repetitions} repeticiones${target.perSide ? " por lado" : ""}`);

  return (
    <article className={`runner-exercise mobility-exercise${isComplete ? " exercise-done" : ""}`}>
      <div className="runner-exercise-top">
        <div>
          <p className="eyebrow">{mobility.kind}</p>
          <h3>{exercise.name}</h3>
          <p>{dose}{item.holdSeconds && ` + ${item.holdSeconds} segundos de estiramiento por lado`}</p>
        </div>
        {started && <span className="exercise-set-count">{completedSets.filter(Boolean).length}/{item.sets}</span>}
      </div>
      <p>{exercise.description}</p>
      {hasImage
        ? <ExerciseImage key={exercise.imageFileName} exercise={exercise} />
        : <p className="exercise-catalog-no-image">Ilustración pendiente</p>}
      {started && (
        <div className="mobility-series" role="group" aria-label={`Series de ${exercise.name}`}>
          {Array.from({ length: item.sets }, (_, index) => {
            const done = completedSets[index] === true;
            const sideLabel = target.perSide ? ` · Lado ${index + 1}` : "";
            const timerMatches = timer.countdown?.exerciseId === exercise.id && timer.countdown.setIndex === index;
            return (
              <div key={index} className="mobility-series-item">
                {seconds !== undefined && !done && (
                  <button type="button" className="rest-start-button countdown-start"
                    onClick={() => timer.begin("exercise", exercise.id, `${exercise.name}${sideLabel}`, seconds, index)}>
                    <Clock3 size={14} aria-hidden="true" />
                    {item.holdSeconds ? "Empezar estiramiento" : "Empezar"} · {seconds} s{sideLabel}
                  </button>
                )}
                {timerMatches && <CountdownPanel timer={timer} onCancel={timer.cancel} />}
                <button type="button" className={`set-toggle${done ? " set-complete" : ""}`}
                  aria-pressed={done}
                  aria-label={`Serie ${index + 1}${sideLabel} · ${done ? "Hecha" : "Marcar"}`}
                  onClick={() => {
                    if (timerMatches) timer.cancel();
                    onToggleSet(index);
                  }}>
                  {done ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                  <span>Serie {index + 1}{sideLabel}</span>
                  <span className="set-toggle-status">{done ? "Hecha" : "Marcar"}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
      <details className="exercise-catalog-technique">
        <summary>Técnica y seguridad</summary>
        <dl className="mobility-details">
          <dt>Zona principal</dt><dd>{mobility.bodyArea}</dd>
          <dt>Objetivo</dt><dd>{mobility.objective}</dd>
          <dt>Posición inicial</dt><dd>{mobility.initialPosition}</dd>
          <dt>Material</dt><dd>{exercise.equipment.length ? exercise.equipment.join(", ") : "Sin material"}</dd>
        </dl>
        <h4>Cómo hacerlo</h4>
        <ol>{exercise.instructions.map((text) => <li key={text}>{text}</li>)}</ol>
        <h4>Respiración</h4><p>{mobility.breathing}</p>
        <h4>Indicaciones técnicas</h4>
        <ul>{mobility.techniqueTips.map((text) => <li key={text}>{text}</li>)}</ul>
        <h4>Errores habituales</h4>
        <ul>{mobility.commonMistakes.map((text) => <li key={text}>{text}</li>)}</ul>
        <h4>Precauciones y adaptaciones</h4>
        <ul>{exercise.safetyTips.map((text) => <li key={text}>{text}</li>)}</ul>
      </details>
    </article>
  );
}
