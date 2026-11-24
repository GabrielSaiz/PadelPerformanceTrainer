import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuditoryCue } from "./AuditoryCue";

describe("AuditoryCue", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("plays five signals only after each confirmation and stops after the last", async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0);
    const play = vi.fn();
    const close = vi.fn().mockResolvedValue(undefined);
    class FakeAudioContext {
      state = "running";
      currentTime = 0;
      destination = {};
      close = close;
      createOscillator() {
        return { frequency: { value: 0 }, connect: vi.fn(), start: play, stop: vi.fn() };
      }
      createGain() {
        return { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() };
      }
    }
    vi.stubGlobal("AudioContext", FakeAudioContext);
    render(<AuditoryCue repetitions={5} />);

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Empezar señales" })));
    expect(play).not.toHaveBeenCalled();
    for (let signal = 1; signal <= 5; signal++) {
      act(() => vi.advanceTimersByTime(1200));
      expect(play).toHaveBeenCalledTimes(signal);
      expect(screen.getByRole("status")).toHaveTextContent(`Señal (${signal}/5)`);
      act(() => vi.advanceTimersByTime(10000));
      expect(play).toHaveBeenCalledTimes(signal);
      if (signal < 5) {
        fireEvent.click(screen.getByRole("button", { name: "Preparar siguiente señal" }));
      }
    }
    expect(screen.getByText(/Marca la serie/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Preparar siguiente señal" })).not.toBeInTheDocument();
  });

  it("cancels a pending signal when cancelled or unmounted", async () => {
    vi.useFakeTimers();
    const play = vi.fn();
    class FakeAudioContext {
      state = "running";
      close = vi.fn().mockResolvedValue(undefined);
      createOscillator = play;
    }
    vi.stubGlobal("AudioContext", FakeAudioContext);
    const { unmount } = render(<AuditoryCue repetitions={5} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Empezar señales" })));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar señales" }));
    act(() => vi.advanceTimersByTime(5000));
    expect(play).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Empezar señales" })));
    unmount();
    act(() => vi.advanceTimersByTime(5000));
    expect(play).not.toHaveBeenCalled();
  });

  it("reports when the audio device cannot be started", async () => {
    class FakeAudioContext {
      state = "suspended";
      resume = vi.fn().mockRejectedValue(new Error("Audio unavailable"));
      close = vi.fn().mockResolvedValue(undefined);
    }
    vi.stubGlobal("AudioContext", FakeAudioContext);
    render(<AuditoryCue repetitions={5} />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Empezar señales" })));
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo activar el sonido");
    expect(screen.getByRole("button", { name: "Empezar señales" })).toBeEnabled();
  });
});
