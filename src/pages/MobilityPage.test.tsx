import { useState } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MobilityPage } from "./MobilityPage";
import { createMobilitySession } from "../types/mobility";

function Page() {
  const [session, setSession] = useState(createMobilitySession);
  return <MobilityPage session={session} onChange={setSession} />;
}

describe("MobilityPage", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("shows a concise three-line schematic instead of generated illustrations", async () => {
    const user = userEvent.setup();
    render(<Page />);
    expect(screen.getAllByRole("article")).toHaveLength(5);
    const picker = screen.getByRole("region", { name: "Elegir rutina de movilidad" });
    expect(within(picker).getAllByRole("button")).toHaveLength(5);
    expect(within(picker).queryByRole("button", { name: /^Movilidad general/ })).not.toBeInTheDocument();
    for (const article of screen.getAllByRole("article")) {
      const title = within(article).getByRole("heading", { level: 3 }).textContent;
      const schematic = within(article).getByRole("list", { name: `Esquema de ${title}` });
      expect(within(schematic).getAllByRole("listitem")).toHaveLength(3);
      expect(within(article).queryByRole("img")).not.toBeInTheDocument();
    }
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Marcar/ })).not.toBeInTheDocument();
    await user.click(screen.getAllByText("Técnica y seguridad", { selector: "summary" })[0]);
    expect(screen.getByText("Inhala por la nariz dejando que se expandan las costillas y el abdomen, sin elevar los hombros.")).toBeVisible();
    for (const [name, count] of [
      [/Movilidad torácica y escapular/, 3],
      [/Movilidad de cadera/, 7],
      [/Cadena posterior y movilidad general/, 5],
    ] as const) {
      await user.click(within(picker).getByRole("button", { name }));
      expect(screen.getAllByRole("article")).toHaveLength(count);
      expect(screen.queryByRole("button", { name: /Marcar/ })).not.toBeInTheDocument();
    }
    await user.click(screen.getByRole("button", { name: /Movilidad lumbar/ }));
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByText("Duración estimada: 6 min.")).toBeVisible();
  });

  it("uses one series per side and a 30 second hold after pigeon repetitions", () => {
    vi.useFakeTimers();
    render(<Page />);
    fireEvent.click(screen.getByRole("button", { name: /Cadena posterior y movilidad general/ }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    const pigeon = screen.getByRole("heading", { name: "Inclinaciones desde posición de paloma" }).closest("article")!;
    expect(within(pigeon).getByText(/10 repeticiones/)).toBeVisible();
    fireEvent.click(within(pigeon).getByRole("button", { name: "Empezar estiramiento · 30 s · Lado 1" }));
    expect(within(pigeon).getByRole("timer")).toHaveTextContent("00:30");
    act(() => vi.advanceTimersByTime(30000));
    expect(within(pigeon).getByRole("button", { name: "Serie 1 · Lado 1 · Marcar" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(within(pigeon).getByRole("button", { name: "Serie 1 · Lado 1 · Marcar" }));
    expect(within(pigeon).queryByRole("timer")).not.toBeInTheDocument();
    expect(within(pigeon).getByRole("button", { name: "Serie 1 · Lado 1 · Hecha" })).toHaveAttribute("aria-pressed", "true");
    expect(within(pigeon).getByRole("button", { name: "Serie 2 · Lado 2 · Marcar" })).toHaveAttribute("aria-pressed", "false");
  });

  it("retains separate routine marks, completes and restarts only the selected routine", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await user.click(screen.getByRole("button", { name: "Empezar rutina" }));
    await user.click(screen.getAllByRole("button", { name: /Marcar/ })[0]);
    await user.click(screen.getByRole("button", { name: /Movilidad lumbar/ }));
    await user.click(screen.getByRole("button", { name: "Empezar rutina" }));
    for (const button of screen.getAllByRole("button", { name: /Marcar/ })) await user.click(button);
    expect(screen.getByRole("status", { name: "Progreso de movilidad" })).toHaveTextContent("Rutina completada");
    await user.click(screen.getByRole("button", { name: "Reiniciar rutina" }));
    expect(screen.queryByRole("button", { name: /Hecha/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Activación general/ }));
    await user.click(screen.getByRole("button", { name: "Empezar rutina" }));
    expect(screen.getByRole("button", { name: /Hecha/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("pauses and resumes a timed side, replaces timers and cancels them on routine change", () => {
    vi.useFakeTimers();
    render(<Page />);
    fireEvent.click(screen.getByRole("button", { name: /Cadena posterior y movilidad general/ }));
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    const stretching = screen.getByRole("heading", { name: "Estiramiento de glúteo en figura 4" }).closest("article")!;
    fireEvent.click(within(stretching).getByRole("button", { name: "Empezar · 30 s · Lado 1" }));
    act(() => vi.advanceTimersByTime(10000));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("timer")).toHaveTextContent("00:20");
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole("timer")).toHaveTextContent("00:19");
    fireEvent.click(within(stretching).getByRole("button", { name: "Empezar · 30 s · Lado 2" }));
    expect(screen.getAllByRole("timer")).toHaveLength(1);
    expect(screen.getByRole("timer")).toHaveTextContent("00:30");
    fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
    expect(screen.getByRole("timer")).toHaveTextContent("00:30");
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    fireEvent.click(within(stretching).getByRole("button", { name: "Empezar · 30 s · Lado 1" }));
    fireEvent.click(screen.getByRole("button", { name: /Movilidad lumbar/ }));
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  });

  it("can unmark a series and restart a routine while its timer is active", () => {
    vi.useFakeTimers();
    render(<Page />);
    fireEvent.click(screen.getByRole("button", { name: "Empezar rutina" }));
    const breathing = screen.getByRole("heading", { name: "Respiración diafragmática" }).closest("article")!;
    fireEvent.click(within(breathing).getByRole("button", { name: "Serie 1 · Marcar" }));
    fireEvent.click(within(breathing).getByRole("button", { name: "Serie 1 · Hecha" }));
    expect(within(breathing).getByRole("button", { name: "Serie 1 · Marcar" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(within(breathing).getByRole("button", { name: "Serie 1 · Marcar" }));
    const tilts = screen.getByRole("heading", { name: "Basculaciones pélvicas tumbado" }).closest("article")!;
    fireEvent.click(within(tilts).getByRole("button", { name: "Serie 1 · Marcar" }));
    fireEvent.click(within(breathing).getByRole("button", { name: "Serie 1 · Hecha" }));
    fireEvent.click(within(breathing).getByRole("button", { name: "Empezar · 60 s" }));
    fireEvent.click(screen.getByRole("button", { name: "Reiniciar rutina" }));
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Hecha/ })).not.toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Progreso de movilidad" })).toHaveTextContent(/^0 de/);
  });
});
