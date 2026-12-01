import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

describe("mobility integration", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("preserves marks but not timers when navigating, without changing training or history", () => {
    const view = render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Entrenar" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar entrenamiento" }));
    const savedTraining = JSON.parse(localStorage.getItem("padel-performance-trainer")!);
    fireEvent.click(screen.getAllByRole("button", { name: "Movilidad" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    const breathing = screen.getByRole("heading", { name: "Respiración diafragmática" }).closest("article")!;
    fireEvent.click(within(breathing).getByRole("button", { name: "Serie 1 · Marcar" }));
    fireEvent.click(screen.getByRole("button", { name: /Cadena posterior y movilidad general/ }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    const stretching = screen.getByRole("heading", { name: "Estiramiento de glúteo en figura 4" }).closest("article")!;
    fireEvent.click(within(stretching).getByRole("button", { name: "Empezar · 30 s · Lado 1" }));
    expect(screen.getByRole("timer")).toHaveTextContent("00:30");
    fireEvent.click(screen.getAllByRole("button", { name: "Inicio" })[0]);
    act(() => vi.advanceTimersByTime(60000));
    fireEvent.click(screen.getAllByRole("button", { name: "Movilidad" })[0]);
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Activación general/ }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    expect(screen.getByRole("button", { name: "Serie 1 · Hecha" })).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(localStorage.getItem("padel-performance-trainer")!)).toEqual({
      ...savedTraining, activeSession: { ...savedTraining.activeSession, durationSeconds: 60 },
    });

    view.unmount();
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Movilidad" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    expect(screen.queryByRole("button", { name: /Hecha/ })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("padel-performance-trainer")!)).toEqual({
      ...savedTraining, activeSession: { ...savedTraining.activeSession, durationSeconds: 60 },
    });
  });
});
