import type { Dispatch, SetStateAction } from "react";
import { mobilityExercises } from "../data/mobilityExercises";
import { mobilityRoutines } from "../data/mobilityRoutines";
import type { MobilitySession } from "../types/mobility";
import { MobilityExerciseCard } from "../components/MobilityExerciseCard";
import { useCountdown } from "../components/RestTimer";

export function MobilityPage({ session, onChange }: {
  session: MobilitySession;
  onChange: Dispatch<SetStateAction<MobilitySession>>;
}) {
  const timer = useCountdown();
  const routine = mobilityRoutines.find(({ id }) => id === session.routineId);
  if (!routine) throw new Error(`Unknown mobility routine: ${session.routineId}`);
  const totalSeries = routine.exercises.reduce((total, { sets }) => total + sets, 0);
  const doneSeries = routine.exercises.reduce((total, { exerciseId }) =>
    total + (session.completedSets[exerciseId]?.filter(Boolean).length ?? 0), 0);

  return (
    <div className="page-stack mobility-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">MOVIMIENTO SIN PRISAS</p>
          <h1>Movilidad</h1>
          <p className="page-subtitle">Elige una de las cinco rutinas independientes del plan semanal. Consulta la técnica y adapta el recorrido.</p>
        </div>
      </div>
      <section className="workout-picker" aria-label="Elegir rutina de movilidad">
        <div className="workout-picker-options">
          {mobilityRoutines.map((option) => (
            <button type="button" key={option.id} aria-pressed={option.id === routine.id}
              className={`workout-picker-option${option.id === routine.id ? " is-selected" : ""}`}
              onClick={() => {
                timer.cancel();
                onChange((current) => ({ ...current, routineId: option.id, started: false }));
              }}>
              <strong>{option.name}</strong>
              <span>{option.exercises.length} ejercicios</span>
            </button>
          ))}
        </div>
      </section>
      <section className="mobility-intro card-surface" aria-label={routine.name}>
        <h2>{routine.name}</h2>
        <p>{routine.description}</p>
        <p><strong>Duración estimada: {Math.round(routine.exercises.reduce((total, item) => total + item.estimatedSeconds, 0) / 60)} min.</strong>{" "}
          Incluye cambios de posición. Las repeticiones no tienen cuenta atrás ni límite de tiempo.</p>
        <p>Busca tensión muscular tolerable, nunca dolor articular o punzante. Reduce el recorrido o detente si aparece dolor.
          Estas indicaciones no sustituyen una valoración profesional.</p>
        {!session.started ? (
          <button type="button" className="button button-dark"
            onClick={() => onChange((current) => ({ ...current, started: true }))}>Empezar rutina</button>
        ) : (
          <div className="countdown-actions">
            <button type="button" onClick={() => {
              timer.cancel();
              onChange((current) => ({
                ...current,
                completedSets: Object.fromEntries(Object.entries(current.completedSets)
                  .filter(([id]) => !routine.exercises.some(({ exerciseId }) => exerciseId === id))),
              }));
            }}>Reiniciar rutina</button>
          </div>
        )}
        {session.started && <p role="status" aria-label="Progreso de movilidad">
          {doneSeries === totalSeries ? "Rutina completada" : `${doneSeries} de ${totalSeries} series completadas`}
        </p>}
        <details className="mobility-help">
          <summary>Series, temporizadores y progreso</summary>
          <p>Un ejercicio por lado tiene dos series: haz un lado en la primera y el contrario en la segunda.
            En movimientos alternos, cuenta las repeticiones hacia cada lado. Marca cada serie manualmente al terminar.</p>
          <p>Iniciar otro temporizador sustituye al anterior. Salir de Movilidad o cambiar de rutina lo cancela, pero conserva las marcas.</p>
          <p>Las marcas duran mientras la app siga abierta; se pierden al recargar o cerrar.
            No se guardan en el historial ni modifican el entrenamiento semanal.</p>
        </details>
      </section>
      {routine.blocks.map((block) => {
        const items = routine.exercises.filter((item) => item.block === block.id);
        return (
          <section key={block.id} className="mobility-block" aria-labelledby={`mobility-${block.id}`}>
            <div className="section-heading">
              <div>
                <h2 id={`mobility-${block.id}`}>{block.title}</h2>
                <p>{block.note} · ≈ {Math.round(items.reduce((total, item) => total + item.estimatedSeconds, 0) / 60)} min</p>
              </div>
            </div>
            {items.map((item) => {
              const exercise = mobilityExercises.find(({ id }) => id === item.exerciseId);
              if (!exercise) throw new Error(`Mobility exercise missing: ${item.exerciseId}`);
              return <MobilityExerciseCard key={exercise.id}
                exercise={exercise} item={item} started={session.started} timer={timer}
                completedSets={session.completedSets[exercise.id] ?? []}
                onToggleSet={(index) => onChange((current) => {
                  const sets = current.completedSets[exercise.id] ?? Array.from({ length: item.sets }, () => false);
                  return { ...current, completedSets: { ...current.completedSets,
                    [exercise.id]: sets.map((done, setIndex) => setIndex === index ? !done : done),
                  } };
                })} />;
            })}
          </section>
        );
      })}
    </div>
  );
}
