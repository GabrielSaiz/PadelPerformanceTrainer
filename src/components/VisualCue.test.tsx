import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VisualCue } from "./VisualCue";

describe("VisualCue", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("shows random green-right and red-left cues while active", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValueOnce(0.9).mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.1).mockReturnValueOnce(0.5);

    const { rerender } = render(<VisualCue active paused={false} visible />);
    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-label",
      "Señal verde: derecha (1)",
    );
    expect(screen.getByText("Verde")).toBeVisible();
    expect(screen.getByText("Derecha (1)")).toBeVisible();

    act(() => vi.advanceTimersByTime(1700));
    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-label",
      "Señal rojo: izquierda (2)",
    );
    expect(screen.getByText("Rojo")).toBeVisible();
    expect(screen.getByText("Izquierda (2)")).toBeVisible();

    rerender(<VisualCue active={false} paused visible />);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-label",
      "Señal rojo: izquierda (2), pausada",
    );
    expect(screen.getByText("Pausada")).toBeVisible();
  });

  it("does not start signaling before the exercise timer runs", () => {
    render(<VisualCue active={false} paused={false} visible={false} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Señales aleatorias · verde derecha · rojo izquierda",
    );
    expect(screen.queryByText("Derecha")).not.toBeInTheDocument();
    expect(screen.queryByText("Izquierda")).not.toBeInTheDocument();
  });

  it("visibly marks a new cue even when the direction repeats", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValueOnce(0.9).mockReturnValueOnce(0)
      .mockReturnValueOnce(0.9).mockReturnValueOnce(0);
    render(<VisualCue active paused={false} visible />);
    const cue = () => screen.getByRole("status", { name: /Señal/ });
    const firstCueId = cue().getAttribute("data-cue-id");

    act(() => vi.advanceTimersByTime(1200));

    expect(cue()).toHaveAttribute("aria-label", "Señal verde: derecha (2)");
    expect(firstCueId).not.toBe(cue().getAttribute("data-cue-id"));
  });
});
