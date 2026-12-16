import { apiFetch } from "./api";

export async function listarHeroSlides() {
  return apiFetch("/api/v1/home/hero", { auth: false });
}

export async function listarHeroSlidesAdmin(token) {
  return apiFetch("/api/v1/home/hero/admin", { headers: { Authorization: `Bearer ${token}` } });
}

export async function crearHeroSlide({ imagen, alt, orden, activo = true }, token) {
  const body = new FormData();
  body.append("imagen", imagen);
  if (alt) body.append("alt", alt);
  if (orden != null) body.append("orden", String(orden));
  body.append("activo", String(activo));
  return apiFetch("/api/v1/home/hero", { method: "POST", body, headers: { Authorization: `Bearer ${token}` } });
}

export async function eliminarHeroSlide(id, token) {
  return apiFetch(`/api/v1/home/hero/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
}
