import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

type Direction = "left" | "right";

const MIN_CUE_INTERVAL_MS = 1200;
const MAX_CUE_INTERVAL_MS = 2200;

export function VisualCue({
  active,
  paused,
  visible,
}: {
  active: boolean;
  paused: boolean;
  visible: boolean;
}) {
  const [direction, setDirection] = useState<Direction | null>(null);

  useEffect(() => {
    if (!active) return;

    let timeoutId: number;
    const showNextCue = () => {
      setDirection(Math.random() < 0.5 ? "left" : "right");
      const interval =
        MIN_CUE_INTERVAL_MS + Math.random() * (MAX_CUE_INTERVAL_MS - MIN_CUE_INTERVAL_MS);
      timeoutId = window.setTimeout(showNextCue, interval);
    };

    showNextCue();
    return () => window.clearTimeout(timeoutId);
  }, [active]);

  if (!visible || !direction) {
    return (
      <div className="visual-cue visual-cue-ready" role="status" aria-live="polite">
        Señales aleatorias · verde derecha · rojo izquierda
      </div>
    );
  }

  const isRight = direction === "right";
  const DirectionIcon = isRight ? ArrowRight : ArrowLeft;
  const side = isRight ? "Derecha" : "Izquierda";
  const color = isRight ? "Verde" : "Rojo";

  return (
    <div
      className={`visual-cue visual-cue-${direction}`}
      role="status"
      aria-live="polite"
      aria-label={`Señal ${color.toLowerCase()}: ${side.toLowerCase()}${paused ? ", pausada" : ""}`}
    >
      <DirectionIcon size={34} strokeWidth={2.5} aria-hidden="true" />
      <span className="visual-cue-color">{color}</span>
      <strong>{side}</strong>
      {paused && <span className="visual-cue-paused">Pausada</span>}
    </div>
  );
}
