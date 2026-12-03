import { Timer } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { playBeep } from "../services/audio";
import { formatDuration } from "../utils/format";

type TimerKind = "exercise" | "rest";
type TimerStatus = "running" | "paused" | "finished";
type CountdownPhase = "preparation" | "exercise" | "rest";

const PREPARATION_SECONDS = 5;

interface Countdown {
  kind: TimerKind;
  phase: CountdownPhase;
  exerciseId: string;
  exerciseName: string;
  durationSeconds: number;
  remainingMs: number;
  deadline: number | null;
  status: TimerStatus;
  setIndex?: number;
}

export function useCountdown() {
  const [countdown, setCountdown] = useState<Countdown | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const countdownRef = useRef<Countdown | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const runIdRef = useRef(0);

  function setCurrentCountdown(next: Countdown | null) {
    countdownRef.current = next;
    setCountdown(next);
  }

  function activateAudio() {
    const runId = runIdRef.current;
    setAudioError(null);
    try {
      let context = audioContextRef.current;
      if (!context || context.state === "closed") {
        context = new AudioContext();
        audioContextRef.current = context;
      }
      if (context.state !== "running") {
        void context.resume().catch((cause: unknown) => {
          if (runIdRef.current !== runId) return;
          setAudioError(
            cause instanceof Error
              ? `No se pudo activar el sonido: ${cause.message}`
              : "No se pudo activar el sonido. Comprueba el audio del dispositivo.",
          );
        });
      }
    } catch (cause) {
      setAudioError(
        cause instanceof Error
          ? `No se pudo activar el sonido: ${cause.message}`
          : "No se pudo activar el sonido. Comprueba el audio del dispositivo.",
      );
    }
  }

  const playCountdownBeep = useCallback(() => {
    const context = audioContextRef.current;
    if (!context) {
      setAudioError("No se pudo reproducir el pitido: Audio is not available.");
      return;
    }

    try {
      playBeep(context);
    } catch (cause) {
      setAudioError(
        cause instanceof Error
          ? `No se pudo reproducir el pitido: ${cause.message}`
          : "No se pudo reproducir el pitido. Comprueba el audio del dispositivo.",
      );
    }
  }, []);

  const updateCountdown = useCallback(() => {
    const current = countdownRef.current;
    if (!current || current.status !== "running" || current.deadline === null) return;

    const now = Date.now();
    const remainingMs = Math.max(0, current.deadline - now);
    if (remainingMs > 0) {
      countdownRef.current = { ...current, remainingMs };
      setCountdown(countdownRef.current);
      return;
    }

    if (current.phase === "preparation") {
      playCountdownBeep();
      const deadline = current.deadline + current.durationSeconds * 1000;
      const exerciseRemainingMs = Math.max(0, deadline - now);
      const finished = exerciseRemainingMs === 0;
      const next: Countdown = {
        ...current,
        phase: "exercise",
        remainingMs: exerciseRemainingMs,
        deadline: finished ? null : deadline,
        status: finished ? "finished" : "running",
      };
      countdownRef.current = next;
      setCountdown(next);
      if (finished) playCountdownBeep();
      return;
    }

    if (current.kind === "exercise") playCountdownBeep();
    const finished: Countdown = { ...current, remainingMs: 0, deadline: null, status: "finished" };
    countdownRef.current = finished;
    setCountdown(finished);
  }, [playCountdownBeep]);

  useEffect(() => {
    if (countdown?.status !== "running" || countdown.deadline === null) return;
    const intervalId = window.setInterval(updateCountdown, 250);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") updateCountdown();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [countdown?.status, countdown?.deadline, updateCountdown]);

  useEffect(() => () => {
    runIdRef.current++;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== "closed") {
      void context.close().catch((cause: unknown) => {
        console.error("Could not close countdown audio context", cause);
      });
    }
  }, []);

  function begin(kind: TimerKind, exerciseId: string, exerciseName: string, seconds: number, setIndex?: number) {
    if (!Number.isFinite(seconds) || seconds <= 0) {
      throw new Error("Countdown duration must be greater than zero.");
    }
    runIdRef.current++;
    setAudioError(null);
    const phase = kind === "exercise" ? "preparation" : "rest";
    if (kind === "exercise") activateAudio();
    const initialSeconds = kind === "exercise" ? PREPARATION_SECONDS : seconds;
    setCurrentCountdown({
      kind,
      phase,
      exerciseId,
      exerciseName,
      durationSeconds: seconds,
      remainingMs: initialSeconds * 1000,
      deadline: Date.now() + initialSeconds * 1000,
      status: "running",
      setIndex,
    });
  }

  function pause() {
    const current = countdownRef.current;
    if (!current || current.status !== "running" || current.deadline === null) return;
    const remainingMs = Math.max(0, current.deadline - Date.now());
    if (remainingMs === 0) {
      updateCountdown();
      if (countdownRef.current?.status === "running") pause();
      return;
    }
    setCurrentCountdown({ ...current, remainingMs, deadline: null, status: "paused" });
  }

  function resume() {
    const current = countdownRef.current;
    if (current?.status !== "paused") return;
    runIdRef.current++;
    if (current.kind === "exercise") activateAudio();
    setCurrentCountdown({
      ...current,
      deadline: Date.now() + current.remainingMs,
      status: "running",
    });
  }

  function restart() {
    const current = countdownRef.current;
    if (!current) return;
    runIdRef.current++;
    if (current.kind === "exercise") activateAudio();
    const initialSeconds = current.kind === "exercise"
      ? PREPARATION_SECONDS
      : current.durationSeconds;
    setCurrentCountdown({
      ...current,
      phase: current.kind === "exercise" ? "preparation" : "rest",
      remainingMs: initialSeconds * 1000,
      deadline: Date.now() + initialSeconds * 1000,
      status: "running",
    });
  }

  function cancel() {
    runIdRef.current++;
    setAudioError(null);
    setCurrentCountdown(null);
  }

  return { countdown, audioError, begin, pause, resume, restart, cancel };
}

export type CountdownController = ReturnType<typeof useCountdown>;

export function CountdownPanel({ timer, onCancel }: {
  timer: CountdownController;
  onCancel: () => void;
}) {
  const { countdown } = timer;
  const continueRef = useRef<HTMLButtonElement>(null);
  const pauseWasFocused = useRef(false);
  useLayoutEffect(() => {
    if (countdown?.status === "finished" && pauseWasFocused.current) {
      continueRef.current?.focus();
      pauseWasFocused.current = false;
    }
  }, [countdown?.status]);
  if (!countdown) return null;
  const title = countdown.kind === "rest" ? "Descanso" : "Ejercicio";
  const stateText = countdown.status === "finished"
    ? `${title} completado`
    : countdown.status === "paused"
      ? `${title} pausado`
      : countdown.phase === "preparation"
        ? "Prepárate para empezar el ejercicio"
        : `${title} en curso`;

  return (
    <div className="active-rest-panel" role="group" aria-label={`${title}: ${countdown.exerciseName}`}>
      <div className="countdown-heading">
        <Timer size={18} aria-hidden="true" />
        <strong role="status">{stateText}</strong>
        <span className="countdown-time" role="timer" aria-label={`Tiempo restante: ${formatDuration(Math.ceil(countdown.remainingMs / 1000))}`}>
          {formatDuration(Math.ceil(countdown.remainingMs / 1000))}
        </span>
      </div>
      <div className="countdown-actions">
        {countdown.status !== "finished" && (
          <button type="button"
            onFocus={() => { pauseWasFocused.current = true; }}
            onBlur={() => { pauseWasFocused.current = false; }}
            onClick={countdown.status === "running" ? timer.pause : timer.resume}>
            {countdown.status === "running" ? "Pausar" : countdown.kind === "rest" ? "Reanudar" : "Continuar"}
          </button>
        )}
        <button type="button" onClick={timer.restart}>Reiniciar</button>
        <button ref={continueRef} type="button" onClick={onCancel}>
          {countdown.kind === "rest" || countdown.status === "finished" ? "Continuar" : "Cancelar"}
        </button>
      </div>
      {timer.audioError && <p role="alert">{timer.audioError}</p>}
    </div>
  );
}
