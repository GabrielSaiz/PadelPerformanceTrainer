import { useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mondayWorkout, wednesdayWorkout } from "../data/trainingPlan";
import { ExerciseCard } from "./ExerciseCard";
import { useCountdown } from "./RestTimer";
import type { ExerciseProgress } from "../types/training";

const item = mondayWorkout.exercises.find(({ exerciseId }) => exerciseId === "goblet-squat")!;

function Card({ completed = false, exerciseItem = item }: {
  completed?: boolean;
  exerciseItem?: typeof item;
}) {
  const timer = useCountdown();
  const [progress, setProgress] = useState<ExerciseProgress>({
    completedSets: Array.from({ length: exerciseItem.sets }, () => completed),
    notes: "Keep this note",
    loadKg: 12,
  });
  return (
    <ExerciseCard
      item={exerciseItem}
      progress={progress}
      onToggleSet={(index) => {
        setProgress((current) => ({
          ...current,
          completedSets: current.completedSets.map((done, setIndex) => setIndex === index ? !done : done),
        }));
        return true;
      }}
      onUpdate={setProgress}
      timer={timer}
    />
  );
}

describe("ExerciseCard folding", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("folds only after the final set, moves focus to the title and allows corrections", async () => {
    const user = userEvent.setup();
    render(<Card />);
    const title = screen.getByRole("button", { name: "Sentadilla goblet" });
    await user.click(screen.getByRole("button", { name: "Serie 1 Marcar" }));
    await user.click(screen.getByRole("button", { name: "Serie 2 Marcar" }));
    expect(title).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "Serie 3 Marcar" }));
    expect(title).toHaveAttribute("aria-expanded", "false");
    expect(title).toHaveFocus();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Serie/ })).not.toBeInTheDocument();
    expect(screen.queryByText("3/3")).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    expect(title).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("spinbutton")).toHaveValue(12);
    expect(screen.getByRole("textbox", { name: "Nota" })).toHaveValue("Keep this note");
    expect(screen.getByRole("button", { name: "Serie 3 Hecha" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Serie 3 Hecha" }));
    expect(title).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "Serie 3 Marcar" }));
    expect(title).toHaveAttribute("aria-expanded", "false");
  });

  it("starts completed exercises folded but allows manual reopening and folding", async () => {
    const user = userEvent.setup();
    render(<Card completed />);
    const title = screen.getByRole("button", { name: "Sentadilla goblet" });
    expect(title).toHaveAttribute("aria-expanded", "false");
    await user.click(title);
    expect(screen.getAllByRole("button", { name: /Serie \d Hecha/ })).toHaveLength(item.sets);
    await user.click(title);
    expect(title).toHaveAttribute("aria-expanded", "false");
  });

  it("shows changing visual directions during the signal exercise and freezes them when paused", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random")
      .mockReturnValueOnce(0.9).mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.1).mockReturnValueOnce(0.5);
    const visualSignal = wednesdayWorkout.exercises.find(
      ({ exerciseId }) => exerciseId === "visual-cue-left-right",
    )!;
    render(<Card exerciseItem={visualSignal} />);

    expect(screen.getByText("Las señales aparecen automáticamente a intervalos aleatorios de 1,2 a 2,2 segundos.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Señales aleatorias · verde derecha · rojo izquierda",
    );
    fireEvent.click(screen.getByRole("button", { name: "Empezar · 30 s" }));
    const cue = () => screen.getByRole("status", { name: /Señal/ });
    expect(screen.queryByRole("status", { name: /Señal/ })).not.toBeInTheDocument();
    expect(screen.getByRole("timer")).toHaveTextContent("00:05");

    act(() => vi.advanceTimersByTime(5000));
    expect(cue()).toHaveAttribute("aria-label", "Señal verde: derecha (1)");

    act(() => vi.advanceTimersByTime(500));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    expect(cue()).toHaveAttribute("aria-label", "Señal verde: derecha (1), pausada");
    act(() => vi.advanceTimersByTime(5000));
    expect(cue()).toHaveAttribute("aria-label", "Señal verde: derecha (1), pausada");

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(cue()).toHaveAttribute("aria-label", "Señal rojo: izquierda (2)");
  });

  it("stops a pending auditory cue when marking a set starts its rest", async () => {
    vi.useFakeTimers();
    const play = vi.fn();
    class FakeAudioContext {
      state = "running";
      close = vi.fn().mockResolvedValue(undefined);
      createOscillator = play;
    }
    vi.stubGlobal("AudioContext", FakeAudioContext);
    const auditorySignal = wednesdayWorkout.exercises.find(
      ({ exerciseId }) => exerciseId === "auditory-cue-movement",
    )!;
    render(<Card exerciseItem={auditorySignal} />);
    expect(screen.getByText("Confirma cuando estés preparado: la siguiente señal sonará tras una espera aleatoria de 1,2 a 2,2 segundos.")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Empezar señales" })));
    fireEvent.click(screen.getByRole("button", { name: "Serie 1 Marcar" }));
    act(() => vi.advanceTimersByTime(5000));
    expect(play).not.toHaveBeenCalled();
    expect(screen.getByRole("group", { name: "Descanso: Señal auditiva y desplazamiento" })).toBeVisible();
    vi.unstubAllGlobals();
  });
});
