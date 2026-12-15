import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { tieneRol } from "../../services/auth";

function RutaPorRol({ roles }) {
  const { sesion, cargando } = useAuth();
  const ubicacion = useLocation();
  if (cargando) return <p>Cargando sesión...</p>;
  if (!tieneRol(sesion, roles)) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  return <Outlet />;
}
export default RutaPorRol;
