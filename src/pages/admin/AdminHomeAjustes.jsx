import { useEffect, useState } from "react";
import { useHomeHero } from "../../hooks/useHomeHero";

function AdminHomeAjustes() {
  const { configurados, cargando, error, crear, eliminar, recargar } = useHomeHero();
  const [archivo, setArchivo] = useState(null);
  const [alt, setAlt] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [accionError, setAccionError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [vistaPrevia, setVistaPrevia] = useState("");

  useEffect(() => {
    if (!archivo) {
      setVistaPrevia("");
      return;
    }
    const url = URL.createObjectURL(archivo);
    setVistaPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  async function guardar(evento) {
    evento.preventDefault();
    setMensaje("");
    setAccionError("");
    if (!archivo) {
      setAccionError("Selecciona una imagen para el hero.");
      return;
    }
    if (!archivo.type.startsWith("image/")) {
      setAccionError("El archivo debe ser una imagen.");
      return;
    }
    setEnviando(true);
    try {
      await crear({ imagen: archivo, alt: alt.trim() });
      setArchivo(null);
      setAlt("");
      evento.target.reset();
      setMensaje("Foto agregada al hero.");
    } catch (e) {
      setAccionError(e.message || "No se pudo agregar la foto.");
    } finally {
      setEnviando(false);
    }
  }

  async function borrar(slide) {
    setMensaje("");
    setAccionError("");
    if (!window.confirm("¿Eliminar esta foto del hero?")) return;
    try {
      await eliminar(slide.id);
      setMensaje("Foto eliminada.");
    } catch (e) {
      setAccionError(e.message || "No se pudo eliminar la foto.");
    }
  }

  return (
    <section>
      <h1>Ajustes del Home</h1>
      <p className="texto-introduccion">Administra las fotos del carrusel principal (hero) del inicio.</p>

      {cargando && <p>Cargando ajustes...</p>}
      {error && (
        <p role="alert" className="alert alert-danger">
          {error} <button className="btn btn-sm btn-outline-danger ms-2" type="button" onClick={recargar}>Reintentar</button>
        </p>
      )}
      {accionError && <p role="alert" className="alert alert-danger">{accionError}</p>}
      {mensaje && <p role="status" className="alert alert-success">{mensaje}</p>}

      <div className="row g-4">
        <div className="col-12 col-xl-5">
          <h2 className="h4">Agregar foto al hero</h2>
          <form noValidate onSubmit={guardar}>
            <div className="mb-3">
              <label className="form-label" htmlFor="hero-imagen">Imagen</label>
              <input id="hero-imagen" className="form-control" type="file" accept="image/*" onChange={(e) => setArchivo(e.target.files?.[0] || null)} required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="hero-alt">Texto alternativo (opcional)</label>
              <input id="hero-alt" className="form-control" type="text" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={160} placeholder="Ej: Cilindro de gas en cocina" />
            </div>
            {vistaPrevia && (
              <div className="mb-3">
                <p className="form-label mb-2">Vista previa</p>
                <img src={vistaPrevia} alt={alt || "Vista previa de la foto del hero"} style={{ maxWidth: "100%", maxHeight: 220, objectFit: "contain" }} />
              </div>
            )}
            <button className="btn btn-primary" type="submit" disabled={enviando}>{enviando ? "Subiendo..." : "Agregar foto"}</button>
          </form>
        </div>

        <div className="col-12 col-xl-7">
          <h2 className="h4">Fotos configuradas</h2>
          {!configurados.length && !cargando ? (
            <p>No hay fotos configuradas. El hero usa las imágenes por defecto.</p>
          ) : (
            <div className="row g-3">
              {configurados.map((slide) => {
                const src = slide.imagenUrl || slide.url || slide.imagen || slide.imageUrl;
                return (
                  <div className="col-12 col-md-6" key={slide.id}>
                    <article className="card h-100">
                      {src ? (
                        <img src={src} alt={slide.alt || "Foto del hero"} className="card-img-top" style={{ height: 180, objectFit: "cover" }} />
                      ) : (
                        <div className="card-img-top d-flex align-items-center justify-content-center bg-light" style={{ height: 180 }}>
                          <span className="text-muted">Sin imagen</span>
                        </div>
                      )}
                      <div className="card-body">
                        <p className="card-text small mb-2"><strong>Alt:</strong> {slide.alt || "(sin texto)"}</p>
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => borrar(slide)}>Eliminar</button>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
export default AdminHomeAjustes;
