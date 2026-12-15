import { Carousel, Container } from "react-bootstrap";
import { Link } from "react-router-dom";

// Para poner la foto del cilindro: guárdala en public/img y escribe
// aquí la ruta, por ejemplo "/img/hero-cilindro.png". Mientras sea null,
// se muestra un círculo decorativo.
const SLIDES = [
  {
    id: 1,
    etiqueta: "De Chillán, para tu hogar",
    titulo: "El calor de tu hogar,",
    destacado: "más cerca.",
    texto:
      "Cilindros de gas y accesorios para el día a día. Elige lo que necesitas y prepara tu pedido a domicilio con Gas El Volcán.",
    imagen: null,
    alt: "Cilindro de gas Gas El Volcán",
    primario: { to: "/catalogo", texto: "Ver productos" },
    secundario: { to: "/nosotros", texto: "Consultar cobertura" },
  },
  {
    id: 2,
    etiqueta: "Despacho a domicilio",
    titulo: "Pide hoy,",
    destacado: "recibe en tu hogar.",
    texto:
      "Despachamos en Chillán y comunas cercanas. Revisa la cobertura en tu comuna y prepara tu pedido en línea.",
    imagen: null,
    alt: "Despacho de cilindros de gas a domicilio",
    primario: { to: "/ofertas", texto: "Ver ofertas" },
    secundario: { to: "/nosotros", texto: "Consultar cobertura" },
  },
];

const reducirMovimiento =
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Hero() {
  const variosSlides = SLIDES.length > 1;

  return (
    <section className="hero-full" aria-label="Presentación de Gas El Volcán">
      <Carousel
        className="hero"
        interval={reducirMovimiento ? null : 7000}
        pause="hover"
        indicators={variosSlides}
        controls={variosSlides}
        prevLabel="Anterior"
        nextLabel="Siguiente"
        prevIcon={<span className="hero__flecha"><i className="bi bi-chevron-left" aria-hidden="true"></i></span>}
        nextIcon={<span className="hero__flecha"><i className="bi bi-chevron-right" aria-hidden="true"></i></span>}
      >
        {SLIDES.map((s, i) => {
          const Titulo = i === 0 ? "h1" : "h2";
          return (
            <Carousel.Item key={s.id}>
              <div className="hero__slide">
                <Container>
                  <div className="hero__grid">
                    <div className="hero__contenido">
                      <span className="hero__etiqueta">{s.etiqueta}</span>
                      <Titulo className="hero__titulo">
                        {s.titulo}{" "}
                        <span className="hero__destacado">{s.destacado}</span>
                      </Titulo>
                      <p className="hero__texto">{s.texto}</p>
                      <div className="hero__acciones">
                        <Link to={s.primario.to} className="btn btn-gv">
                          <i className="bi bi-cart3 me-2" aria-hidden="true"></i>
                          {s.primario.texto} <span aria-hidden="true">→</span>
                        </Link>
                        <Link to={s.secundario.to} className="btn btn-gv-borde">
                          <i className="bi bi-geo-alt me-2" aria-hidden="true"></i>
                          {s.secundario.texto}
                        </Link>
                      </div>
                    </div>

                    <div className="hero__visual">
                      {s.imagen ? (
                        <img
                          className="hero__imagen"
                          src={s.imagen}
                          alt={s.alt}
                          loading={i === 0 ? "eager" : "lazy"}
                        />
                      ) : (
                        <div className="hero__placeholder" aria-hidden="true">
                          <i className="bi bi-fire"></i>
                        </div>
                      )}
                    </div>
                  </div>
                </Container>
              </div>
            </Carousel.Item>
          );
        })}
      </Carousel>
    </section>
  );
}
export default Hero;