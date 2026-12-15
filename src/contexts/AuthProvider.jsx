import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  REFRESH_WINDOW_MS,
  debeRenovar,
  guardarSesion,
  iniciarSesion,
  limpiarSesion,
  recuperarSesion,
  renovarSesion,
  sesionExpirada,
} from "../services/auth";

const MENSAJE_EXPIRADO = "Tu sesión ha expirado. Inicia sesión nuevamente.";

function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    let activo = true;
    recuperarSesion().then((s) => {
      if (!activo) return;
      setSesion(s);
      setCargando(false);
    });
    return () => { activo = false; };
  }, []);

  const finalizarSesion = useCallback((mensaje) => {
    limpiarSesion();
    setSesion(null);
    if (mensaje) setAviso(mensaje);
  }, []);

  useEffect(() => {
    if (!sesion?.token) return;
    if (sesionExpirada(sesion)) {
      finalizarSesion(MENSAJE_EXPIRADO);
      return;
    }
    const restante = sesion.sinRenovar
      ? sesion.vence - Date.now()
      : sesion.vence - REFRESH_WINDOW_MS - Date.now();
    const timer = setTimeout(async () => {
      if (sesion.sinRenovar || sesionExpirada(sesion)) {
        finalizarSesion(MENSAJE_EXPIRADO);
        return;
      }
      try {
        const renovada = await renovarSesion();
        if (sesionExpirada(renovada)) {
          finalizarSesion(MENSAJE_EXPIRADO);
          return;
        }
        setSesion(renovada);
      } catch {
        finalizarSesion(MENSAJE_EXPIRADO);
      }
    }, Math.max(0, restante));
    return () => clearTimeout(timer);
  }, [sesion, finalizarSesion]);

  async function entrar(correo, clave) {
    const nueva = await iniciarSesion(correo, clave);
    setSesion(nueva);
    setAviso(`Sesión iniciada como ${nueva.nombre}.`);
    return nueva;
  }

  function salir() {
    finalizarSesion("Sesión cerrada. Ahora estás fuera de tu cuenta.");
  }

  async function asegurarToken() {
    if (!sesion) return null;
    if (sesionExpirada(sesion)) {
      finalizarSesion(MENSAJE_EXPIRADO);
      return null;
    }
    if (debeRenovar(sesion)) {
      try {
        const renovada = await renovarSesion();
        if (sesionExpirada(renovada)) {
          finalizarSesion(MENSAJE_EXPIRADO);
          return null;
        }
        setSesion(renovada);
        return renovada.token;
      } catch {
        finalizarSesion(MENSAJE_EXPIRADO);
        return null;
      }
    }
    return sesion.token;
  }

  return (
    <AuthContext.Provider value={{ sesion, cargando, entrar, salir, aviso, cerrarAviso: () => setAviso(""), asegurarToken, setSesion: (s) => { guardarSesion(s); setSesion(s); } }}>
      {children}
    </AuthContext.Provider>
  );
}
export default AuthProvider;
