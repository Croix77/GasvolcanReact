import { useCallback, useEffect, useState } from "react";
import { crearHeroSlide, eliminarHeroSlide, listarHeroSlides, listarHeroSlidesAdmin } from "../services/homeApi";
import { useAuth } from "./useAuth";

export const HERO_SLIDES_DEFAULT = [
  {
    id: "default-1",
    etiqueta: "De Chillán, para tu hogar",
    titulo: "El calor de tu hogar,",
    destacado: "más cerca.",
    texto: "Cilindros de gas y accesorios para el día a día. Elige lo que necesitas y prepara tu pedido a domicilio con Gas El Volcán.",
    imagen: null,
    alt: "Cilindro de gas Gas El Volcán",
    primario: { to: "/catalogo", texto: "Ver productos" },
    secundario: { to: "/nosotros", texto: "Consultar cobertura" },
  },
  {
    id: "default-2",
    etiqueta: "Despacho a domicilio",
    titulo: "Pide hoy,",
    destacado: "recibe en tu hogar.",
    texto: "Despachamos en Chillán y comunas cercanas. Revisa la cobertura en tu comuna y prepara tu pedido en línea.",
    imagen: null,
    alt: "Despacho de cilindros de gas a domicilio",
    primario: { to: "/ofertas", texto: "Ver ofertas" },
    secundario: { to: "/nosotros", texto: "Consultar cobertura" },
  },
];

function normalizarSlide(slide, index) {
  const base = HERO_SLIDES_DEFAULT[index % HERO_SLIDES_DEFAULT.length];
  const imagen = slide?.imagenUrl || slide?.url || slide?.imagen || slide?.imageUrl || null;
  return {
    ...base,
    id: slide?.id ?? base.id,
    imagen,
    alt: slide?.alt || slide?.titulo || base.alt,
    etiqueta: slide?.etiqueta || base.etiqueta,
    titulo: slide?.titulo || base.titulo,
    destacado: slide?.destacado ?? base.destacado,
    texto: slide?.texto || base.texto,
    primario: slide?.primario || base.primario,
    secundario: slide?.secundario || base.secundario,
    _configurado: true,
  };
}

export function useHomeHero() {
  const { asegurarToken } = useAuth();
  const [slides, setSlides] = useState(HERO_SLIDES_DEFAULT);
  const [configurados, setConfigurados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      const publico = await listarHeroSlides();
      const listaPublica = Array.isArray(publico) ? publico : publico?.content || publico?.slides || [];
      setSlides(listaPublica.length ? listaPublica.map((s, i) => normalizarSlide(s, i)) : HERO_SLIDES_DEFAULT);

      const token = await asegurarToken().catch(() => null);
      if (token) {
        const admin = await listarHeroSlidesAdmin(token).catch(() => listaPublica);
        const listaAdmin = Array.isArray(admin) ? admin : admin?.content || admin?.slides || [];
        setConfigurados(listaAdmin);
      } else {
        setConfigurados(listaPublica);
      }
      setError("");
    } catch (e) {
      setConfigurados([]);
      setSlides(HERO_SLIDES_DEFAULT);
      setError(e.message || "No se pudieron cargar las fotos del inicio.");
    } finally {
      setCargando(false);
    }
  }, [asegurarToken]);

  useEffect(() => { cargar(); }, [cargar]);

  async function conToken(fn) {
    const token = await asegurarToken();
    if (!token) throw new Error("Sesión inválida.");
    return fn(token);
  }

  async function recargar() {
    setCargando(true);
    await cargar();
  }

  async function crear(datos) {
    await conToken((token) => crearHeroSlide(datos, token));
    await recargar();
  }

  async function eliminar(id) {
    await conToken((token) => eliminarHeroSlide(id, token));
    await recargar();
  }

  return { slides, configurados, cargando, error, recargar, crear, eliminar };
}
