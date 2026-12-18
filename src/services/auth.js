import { apiFetch, esErrorDeSesion, getToken, setToken } from "./api";

const SESION_KEY = "gas-volcan-sesion";
export const REFRESH_WINDOW_MS = 90000;
const DURACION_SESION_MS = 300000;

const ROLES_UI = {
  ADMIN: "administrador",
  VENDEDOR: "vendedor",
  OPERADORA: "operadora",
  REPARTIDOR: "repartidor",
  CLIENTE: "cliente",
};

export function normalizarRol(rol) {
  return ROLES_UI[String(rol || "").toUpperCase()] || "cliente";
}

export function tieneRol(sesion, roles) {
  if (!sesion) return false;
  const actual = sesion.rolReal || sesion.rol;
  return roles.some((rol) => rol === actual || normalizarRol(rol) === sesion.rol);
}

function expDelToken(token) {
  try {
    const payload = String(token).split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const exp = JSON.parse(json).exp;
    return Number.isFinite(exp) ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function vencimiento(token) {
  const exp = expDelToken(token);
  return exp ?? Date.now() + DURACION_SESION_MS;
}

function sesionDesdeRespuesta(res, anterior = {}) {
  const token = res.token || anterior.token;
  const vence = token === anterior.token && anterior.vence ? anterior.vence : vencimiento(token);
  return {
    token,
    correo: res.correo || anterior.correo,
    rol: normalizarRol(res.rol || anterior.rolReal || anterior.rol),
    rolReal: res.rol || anterior.rolReal || anterior.rol,
    nombre: res.nombre || res.correo || anterior.nombre,
    vence,
  };
}

export async function iniciarSesion(correo, clave) {
  const res = await apiFetch("/api/auth/login", {
    method: "POST",
    body: { correo: correo.trim().toLowerCase(), password: clave },
    auth: false,
  });
  const sesion = sesionDesdeRespuesta(res);
  setToken(sesion.token);
  guardarSesion(sesion);
  return sesion;
}

export async function registrarCliente(nombre, correo, password) {
  return apiFetch("/api/auth/registro", {
    method: "POST",
    body: { nombre, correo, password },
    auth: false,
  });
}

export async function recuperarSesion() {
  try {
    const raw = sessionStorage.getItem(SESION_KEY);
    const guardada = raw ? JSON.parse(raw) : null;
    const token = guardada?.token || getToken();
    if (!token) return null;
    setToken(token);
    const me = await apiFetch("/api/auth/me");
    const vence = guardada?.token === token && guardada?.vence ? guardada.vence : vencimiento(token);
    const actual = {
      ...guardada,
      token,
      correo: me.correo,
      nombre: me.nombre || me.correo,
      rol: normalizarRol(me.rol),
      rolReal: me.rol,
      id: me.id,
      activo: me.activo,
      vence,
    };
    guardarSesion(actual);
    return actual;
  } catch (error) {
    if (esErrorDeSesion(error)) limpiarSesion();
    return null;
  }
}

export async function renovarSesion() {
  const anterior = leerSesion();
  const res = await apiFetch("/api/auth/refresh", { method: "POST" });
  const renovada = sesionDesdeRespuesta(res, anterior);
  const actual = {
    ...anterior,
    ...renovada,
    sinRenovar: anterior?.token === renovada.token,
  };
  setToken(actual.token);
  guardarSesion(actual);
  return actual;
}

export function debeRenovar(sesion) {
  return Boolean(sesion?.token && !sesion.sinRenovar && sesion.vence - Date.now() <= REFRESH_WINDOW_MS);
}

export function sesionExpirada(sesion) {
  return !sesion?.token || !Number.isFinite(sesion.vence) || sesion.vence <= Date.now();
}

export function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(SESION_KEY));
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  try {
    if (sesion) sessionStorage.setItem(SESION_KEY, JSON.stringify(sesion));
    else sessionStorage.removeItem(SESION_KEY);
  } catch {}
}

export function limpiarSesion() {
  setToken(null);
  guardarSesion(null);
}
