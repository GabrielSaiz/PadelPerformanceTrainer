import { useEffect, useRef, useState } from "react";

type CuePhase = "idle" | "starting" | "waiting" | "signaled" | "complete";

const MIN_DELAY_MS = 1200;
const MAX_DELAY_MS = 2200;

export function AuditoryCue({ repetitions }: { repetitions: number }) {
  const [phase, setPhase] = useState<CuePhase>("idle");
  const [count, setCount] = useState(0);
  const [error, setError] = useState("");
  const contextRef = useRef<AudioContext | null>(null);
  const generationRef = useRef(0);

  useEffect(() => () => {
    generationRef.current++;
    const context = contextRef.current;
    if (context && context.state !== "closed") {
      void context.close().catch((cause: unknown) => console.error("Could not close audio context", cause));
    }
  }, []);

  useEffect(() => {
    if (phase !== "waiting") return;
    const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
    const timeoutId = window.setTimeout(() => {
      try {
        const context = contextRef.current;
        if (!context || context.state !== "running") throw new Error("Audio context is not running");
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = 880;
        gain.gain.setValueAtTime(0.2, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.2);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.2);
        setCount((current) => current + 1);
        setPhase(count + 1 >= repetitions ? "complete" : "signaled");
      } catch (cause) {
        console.error("Could not play auditory cue", cause);
        setError("No se pudo reproducir el sonido. Comprueba el audio y vuelve a intentarlo.");
        setPhase("idle");
      }
    }, delay);
    return () => window.clearTimeout(timeoutId);
  }, [phase, count, repetitions]);

  async function start() {
    const generation = ++generationRef.current;
    setError("");
    setCount(0);
    setPhase("starting");
    try {
      const context = contextRef.current ?? new AudioContext();
      contextRef.current = context;
      if (context.state !== "running") await context.resume();
      if (generation !== generationRef.current) return;
      if (context.state !== "running") throw new Error("Audio context is not running");
      setPhase("waiting");
    } catch (cause) {
      if (generation !== generationRef.current) return;
      console.error("Could not activate audio", cause);
      setError("No se pudo activar el sonido. Comprueba el audio y vuelve a intentarlo.");
      setPhase("idle");
    }
  }

  function cancel() {
    generationRef.current++;
    setPhase("idle");
    setCount(0);
    setError("");
  }

  return (
    <div className="auditory-cue">
      <div role="status" aria-live="polite">
        {phase === "idle" && "Una señal sonora para desplazarte hacia delante."}
        {phase === "starting" && "Activando sonido…"}
        {phase === "waiting" && "Espera el pitido…"}
        {(phase === "signaled" || phase === "complete") && `Señal (${count}/${repetitions})`}
      </div>
      {phase === "signaled" && <p>Vuelve a la posición inicial y confirma cuando estés preparado.</p>}
      {phase === "complete" && <p>Marca la serie cuando hayas terminado.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="countdown-actions">
        {(phase === "idle" || phase === "complete") && (
          <button type="button" onClick={start}>
            {phase === "complete" ? "Empezar de nuevo" : "Empezar señales"}
          </button>
        )}
        {phase === "signaled" && (
          <button type="button" onClick={() => setPhase("waiting")}>Preparar siguiente señal</button>
        )}
        {(phase === "starting" || phase === "waiting" || phase === "signaled") && (
          <button type="button" onClick={cancel}>Cancelar señales</button>
        )}
      </div>
    </div>
  );
}
