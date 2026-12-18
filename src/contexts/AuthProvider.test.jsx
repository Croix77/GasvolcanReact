import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useAuth } from "../hooks/useAuth";
import { getToken } from "../services/api";
import { leerSesion } from "../services/auth";
import AuthProvider from "./AuthProvider";

afterEach(() => vi.useRealTimers());

it("renueva el JWT automáticamente y mantiene la sesión durante diez minutos", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));
  const correo = "cliente@example.com";
  const peticiones = vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
    const exp = Math.floor(Date.now() / 1000) + 300;
    const token = `header.${btoa(JSON.stringify({ exp }))}.firma`;
    return Response.json({ correo, rol: "CLIENTE", token });
  });

  const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
  await act(async () => {
    await result.current.entrar(correo, "clave-de-prueba");
  });

  // Cada JWT dura cinco minutos y se renueva 90 segundos antes de vencer.
  for (let ciclo = 0; ciclo < 2; ciclo++) {
    const anterior = result.current.sesion.token;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(210_000);
    });
    expect(peticiones).toHaveBeenLastCalledWith("/api/auth/refresh", expect.objectContaining({
      method: "POST",
      headers: { Authorization: `Bearer ${anterior}` },
    }));
    expect(result.current.sesion).toMatchObject({ correo, rol: "cliente" });
    expect(result.current.sesion.token).not.toBe(anterior);
    expect(getToken()).toBe(result.current.sesion.token);
    expect(leerSesion().token).toBe(result.current.sesion.token);
  }

  await act(async () => {
    await vi.advanceTimersByTimeAsync(180_000);
  });
  expect(peticiones).toHaveBeenCalledTimes(3);
  expect(result.current.sesion.vence).toBeGreaterThan(Date.now());
});
